import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BarChart3, LogOut, Radio, Vote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Wordmark } from "@/components/wordmark";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Result } from "@/components/ResultBars";
import { logOut } from "../actions";
import { NewPollForm } from "./new-poll-form";
import { PollList, type DashboardPoll } from "./poll-list";

export const metadata: Metadata = { title: "Your polls" };

export default function DashboardPage() {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="shrink-0 rounded-lg" aria-label="Dìbò home">
            <Wordmark />
          </Link>
          <div className="flex items-center gap-1">
            <Suspense fallback={<span className="h-4 w-32 animate-pulse rounded bg-sunken" />}>
              <WhoAmI />
            </Suspense>
            <span className="mx-1 h-6 w-px bg-line" aria-hidden />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">Host dashboard</p>
        <h1 className="display mt-2 text-4xl font-semibold leading-tight sm:text-5xl">Your polls</h1>

        <Suspense fallback={<DashboardSkeleton />}>
          <Polls />
        </Suspense>
      </main>
    </>
  );
}

async function WhoAmI() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-[16rem] truncate px-2 text-sm text-ink-soft sm:inline">
        Logged in as <span className="font-bold text-ink">{user.email}</span>
      </span>
      <form action={logOut}>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
          title={user.email ? `Logged in as ${user.email}` : undefined}
        >
          <LogOut className="size-4" aria-hidden />
          Log out
        </button>
      </form>
    </div>
  );
}

async function Polls() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Polls are readable by everyone, so here we filter to MY polls on purpose.
  const { data: rows, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="mt-8 rounded-2xl bg-alarm-soft px-5 py-4 font-semibold text-alarm">
        Couldn&apos;t load your polls: {error.message}
      </p>
    );
  }

  // Every option's count for those polls, in one query.
  const ids = rows.map((p) => p.id);
  const { data: resultRows } = ids.length
    ? await supabase
        .from("poll_results")
        .select("poll_id, option_id, label, position, votes")
        .in("poll_id", ids)
        .order("position")
    : { data: [] as (Result & { poll_id: number })[] };

  const polls: DashboardPoll[] = rows.map((p) => ({
    ...p,
    results: (resultRows ?? []).filter((r) => r.poll_id === p.id),
  }));

  const totalVotes = (resultRows ?? []).reduce((sum, r) => sum + r.votes, 0);
  const openNow = polls.filter((p) => p.is_open).length;

  // Build full share links from the request's host, so they work on Vercel too.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  return (
    <>
      <dl className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
        <Stat icon={BarChart3} label="Polls" value={polls.length} />
        <Stat icon={Vote} label="Votes cast" value={totalVotes} />
        <Stat icon={Radio} label="Open now" value={openNow} highlight={openNow > 0} />
      </dl>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div className="lg:sticky lg:top-24">
          <NewPollForm />
        </div>
        <PollList polls={polls} origin={origin} />
      </div>
    </>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-4 py-4 sm:px-5">
      <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">
        <Icon className={`size-4 ${highlight ? "text-leaf" : "text-gold"}`} />
        <span className="truncate">{label}</span>
      </dt>
      <dd className="display mt-2 text-3xl font-semibold tabular-nums sm:text-4xl">{value}</dd>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mt-8 animate-pulse">
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-sunken" />
        ))}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div className="h-96 rounded-3xl bg-sunken" />
        <div className="space-y-4">
          <div className="h-52 rounded-3xl bg-sunken" />
          <div className="h-52 rounded-3xl bg-sunken" />
        </div>
      </div>
    </div>
  );
}
