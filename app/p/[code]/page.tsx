import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/components/ResultBars";
import { PollClient } from "./poll-client";

// Public page: guests vote here without logging in.
export default function VotePage({ params }: PageProps<"/p/[code]">) {
  return (
    <main className="flex-1 bg-gradient-to-br from-[#7B2CBF] via-[#C9184A] to-[#FF6D00] px-4 py-8 font-sans text-white sm:py-12">
      <div className="mx-auto max-w-xl">
        <Link
          href="/"
          className="text-lg font-black uppercase tracking-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.25)]"
        >
          Owambe <span className="text-[#FFD60A]">Polls</span>
        </Link>
        {/* Request-time data goes behind Suspense (Cache Components). */}
        <Suspense
          fallback={<p className="mt-10 text-2xl font-black opacity-80">Loading the poll…</p>}
        >
          <Poll params={params} />
        </Suspense>
      </div>
    </main>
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
    <>
      <h1 className="mt-8 text-[clamp(2.25rem,9vw,3.75rem)] font-black leading-[0.95] tracking-tight drop-shadow-[0_4px_0_rgba(0,0,0,0.2)]">
        {poll.question}
      </h1>
      <PollClient
        pollId={poll.id}
        options={poll.options.map(({ id, label }) => ({ id, label }))}
        isOpen={poll.is_open}
        initialResults={results}
        initialMine={mine}
      />
    </>
  );
}
