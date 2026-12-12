"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ResultBars, type Result } from "./ResultBars";
import { LockIcon, UsersIcon } from "./icons";

// Results that move on their own: Supabase Realtime tells us when a vote lands,
// and we re-read every 5 seconds as a backup.
export function LiveResults({
  pollId,
  initialResults,
  initialOpen = true,
  mine,
  big = false,
  showTotal = false,
  showClosed = false,
}: {
  pollId: number;
  initialResults: Result[];
  initialOpen?: boolean;
  mine?: number | null;
  big?: boolean; // projector size
  showTotal?: boolean; // the big total, for the Present screen
  showClosed?: boolean; // a live "Voting closed" banner, for the Present screen
}) {
  const [results, setResults] = useState(initialResults);
  const [isOpen, setIsOpen] = useState(initialOpen);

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

  return (
    <div>
      {showClosed && !isOpen && (
        <p className="mb-6 flex items-center justify-center gap-3 rounded-3xl bg-black/40 px-6 py-5 text-center text-4xl font-black uppercase tracking-wide sm:text-6xl">
          <LockIcon size={52} className="shrink-0 text-[#FFD60A]" />
          Voting closed
        </p>
      )}
      {showTotal && (
        <p className="mb-6 flex items-center gap-3 text-3xl font-black sm:text-5xl">
          <UsersIcon size={48} className="shrink-0 text-[#FFD60A]" />
          <span className="tabular-nums">{total}</span>
          {total === 1 ? "vote" : "votes"}
        </p>
      )}
      <ResultBars results={results} mine={mine} big={big} />
    </div>
  );
}
