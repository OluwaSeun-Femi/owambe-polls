"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, ChevronRight, LoaderCircle, Lock, Share2 } from "lucide-react";
import { LiveResults } from "@/components/LiveResults";
import { LiveDot } from "@/components/live-dot";
import { letter, seriesColour, type Result } from "@/components/ResultBars";
import { vote } from "./actions";

type Option = { id: number; label: string };

const CONFETTI = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)", "var(--gold-bright)"];

export function PollClient({
  code,
  question,
  pollId,
  options,
  isOpen,
  initialResults,
  initialMine,
}: {
  code: string;
  question: string;
  pollId: number;
  options: Option[];
  isOpen: boolean;
  initialResults: Result[] | null; // set when this browser already voted, or the poll is closed
  initialMine: number | null;
}) {
  const [state, formAction, pending] = useActionState(vote, null);
  const [picked, setPicked] = useState<number | null>(null);

  const results = state?.results ?? initialResults;
  const closed = !isOpen || state?.closed === true;
  const mine = state?.mine ?? initialMine;

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: question, text: `Cast your vote: ${question}`, url });
        return;
      } catch {
        // Cancelled, or not allowed: fall through to WhatsApp.
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`Cast your vote: ${question}\n${url}`)}`, "_blank", "noopener");
  }

  return (
    <div>
      {state?.ok && <Celebration />}

      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">Poll · {code}</span>
        {closed ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
            <Lock className="size-3.5" aria-hidden />
            Closed
          </span>
        ) : (
          <LiveDot />
        )}
      </div>

      <h1 className="display anim-rise mt-4 text-[clamp(2.1rem,8vw,3.25rem)] font-semibold leading-[1.05]">{question}</h1>

      {state?.message && (
        <p
          key={state.message}
          role="status"
          aria-live="polite"
          className={`anim-rise mt-6 flex items-center gap-2.5 rounded-2xl px-4 py-3.5 font-semibold ${
            state.ok ? "bg-leaf-soft text-leaf" : "bg-alarm-soft text-alarm"
          }`}
        >
          {state.ok ? <CheckCircle2 className="size-5 shrink-0" aria-hidden /> : <Lock className="size-5 shrink-0" aria-hidden />}
          {state.ok ? "Your vote is in. Thank you!" : state.message}
        </p>
      )}

      {closed && !state?.message && (
        <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-sunken px-4 py-3.5 font-semibold text-ink-soft">
          <Lock className="size-5 shrink-0" aria-hidden />
          Voting is closed. Here&apos;s how it ended.
        </p>
      )}
      {closed && state?.closed && (
        <p className="mt-3 text-sm font-semibold text-ink-faint">Voting is closed. Here&apos;s how it ended.</p>
      )}

      {results ? (
        <div className="anim-rise mt-8 rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-md)] sm:p-7">
          <LiveResults pollId={pollId} initialResults={results} mine={mine} />
          {!closed && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <span className="text-sm text-ink-faint">Results update as votes land.</span>
              <button
                type="button"
                onClick={share}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong px-3.5 text-sm font-bold transition-colors hover:bg-sunken"
              >
                <Share2 className="size-4" aria-hidden />
                Share poll
              </button>
            </div>
          )}
        </div>
      ) : (
        <form action={formAction} className="mt-8 space-y-3">
          <input type="hidden" name="poll_id" value={pollId} />
          <p className="text-sm font-semibold text-ink-soft">Tap your answer. You get one vote.</p>
          {options.map((o, i) => {
            const isPicked = picked === o.id;
            return (
              <button
                key={o.id}
                name="option_id"
                value={o.id}
                disabled={pending}
                onClick={() => setPicked(o.id)}
                className={`group flex min-h-[72px] w-full items-center gap-4 rounded-2xl border bg-surface px-4 py-3 text-left shadow-[var(--shadow-sm)] transition-[transform,border-color,background-color] duration-150 active:scale-[0.985] disabled:cursor-default ${
                  isPicked && pending ? "border-indigo bg-indigo-soft" : "border-line hover:border-line-strong"
                } ${pending && !isPicked ? "opacity-50" : ""}`}
              >
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-xl text-base font-bold"
                  style={{ color: seriesColour(i), background: `color-mix(in oklab, ${seriesColour(i)} 15%, transparent)` }}
                  aria-hidden
                >
                  {letter(i)}
                </span>
                <span className="flex-1 text-xl font-semibold leading-snug">{o.label}</span>
                {isPicked && pending ? (
                  <LoaderCircle className="size-5 shrink-0 animate-spin text-indigo" aria-label="Voting" />
                ) : (
                  <ChevronRight className="size-5 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                )}
              </button>
            );
          })}
        </form>
      )}
    </div>
  );
}

/** A short burst of confetti in the poll's own colours. */
function Celebration() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 42 }, (_, i) => (
        <span
          key={i}
          className="confetti-fall absolute top-0 block rounded-[2px]"
          style={
            {
              left: `${(i * 37) % 100}%`,
              width: i % 3 === 0 ? 6 : 8,
              height: i % 3 === 0 ? 14 : 8,
              background: CONFETTI[i % CONFETTI.length],
              animationDelay: `${(i % 7) * 0.09}s`,
              animationDuration: `${1.9 + (i % 5) * 0.28}s`,
              "--drift": `${((i % 9) - 4) * 14}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
