"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ResultBars, type Result } from "./ResultBars";

/**
 * Results that move on their own: Supabase Realtime tells us when a vote lands,
 * and we re-read every 5 seconds as a backup. `pulse` goes up by one per new vote.
 */
export function useLiveResults(pollId: number, initialResults: Result[], initialOpen = true) {
  const [results, setResults] = useState(initialResults);
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [pulse, setPulse] = useState(0);

  // If the parent hands us fresh results (e.g. right after voting), use them.
  const [prevInitial, setPrevInitial] = useState(initialResults);
  if (initialResults !== prevInitial) {
    setPrevInitial(initialResults);
    setResults(initialResults);
  }

  // Only the newest re-read wins, so a slow old answer can't undo a new one.
  const latest = useRef(0);

  useEffect(() => {
    const supabase = createClient();

    async function reload() {
      const ticket = ++latest.current;
      const [{ data: rows }, { data: poll }] = await Promise.all([
        supabase
          .from("poll_results")
          .select("option_id, label, position, votes")
          .eq("poll_id", pollId)
          .order("position"),
        supabase.from("polls").select("is_open").eq("id", pollId).maybeSingle(),
      ]);
      if (ticket !== latest.current) return;
      if (rows) setResults(rows as Result[]);
      if (poll) setIsOpen(poll.is_open);
    }

    const channel = supabase
      .channel(`votes-${pollId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "votes", filter: `poll_id=eq.${pollId}` },
        () => {
          setPulse((p) => p + 1);
          reload();
        },
      )
      .subscribe();

    const timer = setInterval(reload, 5000);

    return () => {
      clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [pollId]);

  const total = results.reduce((sum, r) => sum + r.votes, 0);
  return { results, isOpen, total, pulse };
}

/** The live bars on the vote page. */
export function LiveResults({
  pollId,
  initialResults,
  mine,
}: {
  pollId: number;
  initialResults: Result[];
  mine?: number | null;
}) {
  const { results } = useLiveResults(pollId, initialResults);
  return <ResultBars results={results} mine={mine} />;
}
