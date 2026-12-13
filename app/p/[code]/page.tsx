import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/site-header";
import type { Result } from "@/components/ResultBars";
import { PollClient } from "./poll-client";

export const metadata: Metadata = { title: "Vote" };

// Public page: guests vote here without logging in.
export default function VotePage({ params }: PageProps<"/p/[code]">) {
  return (
    <>
      <SiteHeader minimal />
      <main className="adire flex-1 px-4 pb-safe pt-8 sm:pt-12">
        <div className="mx-auto max-w-xl">
          {/* Request-time data goes behind Suspense (Cache Components). */}
          <Suspense fallback={<VoteSkeleton />}>
            <Poll params={params} />
          </Suspense>
        </div>
      </main>
    </>
  );
}

async function Poll({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const { code } = await params;

  // Codes are 6 lowercase hex characters (made by the database).
  if (!/^[0-9a-f]{6}$/.test(code)) notFound();

  const supabase = await createClient();
  const { data: poll } = await supabase
    .from("polls")
    .select("id, question, is_open, options(id, label, position)")
    .eq("code", code)
    .order("position", { referencedTable: "options" })
    .maybeSingle();

  if (!poll) notFound();

  // Has this browser already voted on this poll?
  const voterId = (await cookies()).get("voter_id")?.value;
  let mine: number | null = null;
  if (voterId) {
    const { data: myVote } = await supabase
      .from("votes")
      .select("option_id")
      .eq("poll_id", poll.id)
      .eq("voter_id", voterId)
      .maybeSingle();
    mine = myVote?.option_id ?? null;
  }

  // Show results instead of buttons once voted, or when the poll is closed.
  let results: Result[] | null = null;
  if (mine !== null || !poll.is_open) {
    const { data } = await supabase
      .from("poll_results")
      .select("option_id, label, position, votes")
      .eq("poll_id", poll.id)
      .order("position");
    results = data ?? [];
  }

  return (
    <PollClient
      code={code}
      question={poll.question}
      pollId={poll.id}
      options={poll.options.map(({ id, label }: { id: number; label: string }) => ({ id, label }))}
      isOpen={poll.is_open}
      initialResults={results}
      initialMine={mine}
    />
  );
}

function VoteSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading the poll">
      <div className="h-4 w-32 rounded bg-sunken" />
      <div className="mt-5 h-12 w-4/5 rounded-lg bg-sunken" />
      <div className="mt-10 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[72px] rounded-2xl bg-sunken" />
        ))}
      </div>
    </div>
  );
}
