"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Download, LoaderCircle, MessageCircle, MonitorPlay, Trash2, Vote } from "lucide-react";
import { toast } from "sonner";
import { letter, seriesColour, type Result } from "@/components/ResultBars";
import { CopyButton } from "./copy-button";
import { ToggleButton } from "./toggle-button";
import { deletePoll } from "./actions";

export type DashboardPoll = {
  id: number;
  code: string;
  question: string;
  is_open: boolean;
  created_at: string;
  results: Result[];
};

type Filter = "all" | "open" | "closed";

// Fixed locale and time zone, so the server and the browser print the same date.
const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

export function PollList({ polls, origin }: { polls: DashboardPoll[]; origin: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const counts = {
    all: polls.length,
    open: polls.filter((p) => p.is_open).length,
    closed: polls.filter((p) => !p.is_open).length,
  };
  const shown = polls.filter((p) => filter === "all" || (filter === "open") === p.is_open);

  return (
    <section aria-labelledby="my-polls">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-polls" className="display text-2xl font-semibold">
          My polls
        </h2>
        <div role="tablist" aria-label="Filter polls" className="inline-flex rounded-xl border border-line bg-surface p-1">
          {(["all", "open", "closed"] as const).map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`h-8 rounded-lg px-3 text-sm font-semibold capitalize transition-colors ${
                filter === f ? "bg-sunken text-ink" : "text-ink-faint hover:text-ink"
              }`}
            >
              {f} <span className="tabular-nums text-ink-faint">{counts[f]}</span>
            </button>
          ))}
        </div>
      </div>

      {polls.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-dashed border-line-strong px-6 py-14 text-center">
          <Vote className="mx-auto size-9 text-ink-faint" aria-hidden />
          <p className="display mt-4 text-xl font-semibold">No polls yet</p>
          <p className="mt-1 text-ink-soft">Make your first one, or tap a quick start.</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-sunken px-5 py-8 text-center font-semibold text-ink-soft">
          No {filter} polls.
        </p>
      ) : (
        <ul className="mt-5 space-y-4">
          {shown.map((poll) => (
            <PollCard key={poll.id} poll={poll} origin={origin} />
          ))}
        </ul>
      )}
    </section>
  );
}

function PollCard({ poll, origin }: { poll: DashboardPoll; origin: string }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, startDelete] = useTransition();

  const shareLink = `${origin}/p/${poll.code}`;
  const total = poll.results.reduce((sum, r) => sum + r.votes, 0);
  const leader = total > 0 ? poll.results.reduce((a, b) => (b.votes > a.votes ? b : a)) : null;
  const tie = leader && poll.results.filter((r) => r.votes === leader.votes).length > 1;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Cast your vote: ${poll.question}\n${shareLink}`)}`;

  function remove() {
    startDelete(async () => {
      const result = await deletePoll(poll.id);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
      setConfirming(false);
    });
  }

  return (
    <li className="anim-rise rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-faint">
            {poll.is_open ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf-soft px-2.5 py-1 font-bold text-leaf">
                <span className="size-1.5 rounded-full bg-leaf" aria-hidden />
                Open
              </span>
            ) : (
              <span className="rounded-full bg-sunken px-2.5 py-1 font-bold text-ink-soft">Closed</span>
            )}
            <span>{when.format(new Date(poll.created_at))}</span>
          </div>
          <h3 className="display mt-2.5 text-xl font-semibold leading-snug sm:text-2xl">{poll.question}</h3>
        </div>
        <div className="shrink-0 text-right">
          <p className="display text-3xl font-semibold tabular-nums leading-none">{total}</p>
          <p className="mt-1 text-xs font-semibold text-ink-faint">{total === 1 ? "vote" : "votes"}</p>
        </div>
      </div>

      {/* The whole result at a glance: one stacked bar. */}
      <div className="mt-4">
        <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
          {total > 0 &&
            poll.results.map(
              (r, i) =>
                r.votes > 0 && (
                  <span key={r.option_id} style={{ flexGrow: r.votes, background: seriesColour(i) }} />
                ),
            )}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          {poll.results.map((r, i) => (
            <span key={r.option_id} className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: seriesColour(i) }} aria-hidden />
              <span className="sr-only">{letter(i)}.</span>
              {r.label}
              <span className="tabular-nums text-ink-faint">{r.votes}</span>
            </span>
          ))}
        </p>
        <p className="mt-1.5 text-sm font-semibold">
          {!leader ? (
            <span className="text-ink-faint">No votes yet</span>
          ) : tie ? (
            <span className="text-ink-soft">It&apos;s a tie at the top</span>
          ) : (
            <span className="text-ink">
              {leader.label} {poll.is_open ? "leads" : "won"} with {Math.round((leader.votes / total) * 100)}%
            </span>
          )}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-1 rounded-xl border border-line bg-paper py-1 pl-3 pr-1">
        <span className="shrink-0 rounded-md bg-sunken px-1.5 py-0.5 font-mono text-xs font-bold text-ink-soft">
          {poll.code}
        </span>
        <a
          href={`/p/${poll.code}`}
          className="min-w-0 flex-1 truncate px-1 font-mono text-sm text-indigo underline-offset-2 hover:underline"
        >
          {shareLink}
        </a>
        <CopyButton text={shareLink} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href={`/p/${poll.code}/present`}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo px-4 text-sm font-bold text-on-indigo transition-colors hover:bg-indigo-hover"
        >
          <MonitorPlay className="size-4" aria-hidden />
          Present
        </Link>
        <ToggleButton pollId={poll.id} isOpen={poll.is_open} />
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-3.5 text-sm font-bold text-ink transition-colors hover:bg-sunken"
        >
          <MessageCircle className="size-4" aria-hidden />
          WhatsApp
        </a>
        <a
          href={`/api/polls/${poll.code}/csv`}
          download
          title="Download results as CSV"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-3.5 text-sm font-bold text-ink transition-colors hover:bg-sunken"
        >
          <Download className="size-4" aria-hidden />
          CSV
        </a>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          aria-label="Delete poll"
          title="Delete poll"
          className="ml-auto grid size-10 place-items-center rounded-xl text-ink-faint transition-colors hover:bg-alarm-soft hover:text-alarm"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>

      {confirming && (
        <div
          role="alertdialog"
          aria-label="Delete this poll?"
          className="anim-rise mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-alarm/30 bg-alarm-soft px-4 py-3"
        >
          <p className="text-sm font-semibold text-alarm">
            Delete this poll and its {total} {total === 1 ? "vote" : "votes"}? This can&apos;t be undone.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="h-9 rounded-lg px-3 text-sm font-bold text-ink-soft hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-alarm px-3 text-sm font-bold text-surface disabled:opacity-60"
            >
              {deleting && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
