import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { LiveResults } from "@/components/LiveResults";
import { QrCode } from "@/components/QrCode";
import type { Result } from "@/components/ResultBars";

// Public, full-screen view for the projector.
export default function PresentPage({ params }: PageProps<"/p/[code]/present">) {
  return (
    <main className="flex min-h-screen flex-1 flex-col bg-gradient-to-br from-[#3C096C] via-[#7B2CBF] to-[#C9184A] px-6 py-8 font-sans text-white sm:px-12 sm:py-10">
      <Suspense
        fallback={<p className="m-auto text-4xl font-black opacity-80">Loading the poll…</p>}
      >
        <Present params={params} />
      </Suspense>
    </main>
  );
}

async function Present({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const { code } = await params;
  if (!/^[0-9a-f]{6}$/.test(code)) notFound();

  const supabase = await createClient();
  const { data: poll } = await supabase
    .from("polls")
    .select("id, question, is_open")
    .eq("code", code)
    .maybeSingle();
  if (!poll) notFound();

  const { data } = await supabase
    .from("poll_results")
    .select("option_id, label, position, votes")
    .eq("poll_id", poll.id)
    .order("position");
  const results: Result[] = data ?? [];

  // The full vote link, from the request's host, so on Vercel it's the live link.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const voteLink = `${proto}://${host}/p/${code}`;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xl font-black uppercase tracking-tight sm:text-2xl">
          Owambe <span className="text-[#FFD60A]">Polls</span>
        </p>
        <p className="rounded-full bg-black/25 px-4 py-1.5 text-sm font-bold uppercase tracking-widest sm:text-base">
          Scan to vote
        </p>
      </div>

      <h1 className="mt-6 text-[clamp(2.75rem,6.5vw,6.5rem)] font-black leading-[0.95] tracking-tight drop-shadow-[0_5px_0_rgba(0,0,0,0.25)]">
        {poll.question}
      </h1>

      <div className="mt-10 grid flex-1 items-start gap-10 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
        <div className="flex flex-col items-center gap-4 lg:items-start">
          <div className="rounded-3xl bg-white p-4 shadow-[0_10px_0_rgba(0,0,0,0.25)]">
            <QrCode value={voteLink} />
          </div>
          <p className="max-w-full break-all text-center font-mono text-lg font-bold text-[#FFD60A] sm:text-2xl lg:text-left">
            {voteLink}
          </p>
        </div>

        <LiveResults
          pollId={poll.id}
          initialResults={results}
          initialOpen={poll.is_open}
          big
          showTotal
          showClosed
        />
      </div>
    </div>
  );
}
