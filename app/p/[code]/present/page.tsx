import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Result } from "@/components/ResultBars";
import { PresentStage } from "./present-stage";

export const metadata: Metadata = { title: "Present" };

// Public, full-screen view for the projector. Always dark (.stage), whatever the theme.
export default function PresentPage({ params }: PageProps<"/p/[code]/present">) {
  return (
    <main className="stage adire flex min-h-dvh flex-1 flex-col bg-paper text-ink">
      <Suspense
        fallback={<p className="display m-auto text-4xl font-semibold text-ink-soft">Setting the stage…</p>}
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
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");

  return (
    <PresentStage
      code={code}
      host={host}
      voteLink={`${proto}://${host}/p/${code}`}
      pollId={poll.id}
      question={poll.question}
      initialOpen={poll.is_open}
      initialResults={results}
    />
  );
}
