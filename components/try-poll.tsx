"use client";

import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { letter, seriesColour } from "./ResultBars";

// A pretend poll for the home page. Nothing is saved: it only lives in this tab.
const START = [
  { label: "Jollof", votes: 18 },
  { label: "Fried rice", votes: 11 },
  { label: "Ofada", votes: 7 },
];

export function TryPoll() {
  const [options, setOptions] = useState(START);
  const [mine, setMine] = useState<number | null>(null);

  const total = options.reduce((sum, o) => sum + o.votes, 0);
  const top = Math.max(...options.map((o) => o.votes));

  function vote(i: number) {
    if (mine !== null) return;
    setMine(i);
    setOptions((all) => all.map((o, j) => (j === i ? { ...o, votes: o.votes + 1 } : o)));
  }

  function reset() {
    setMine(null);
    setOptions(START);
  }

  return (
    <div className="rounded-[28px] border border-line bg-surface p-5 shadow-[var(--shadow-lg)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-line-strong pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">Try it · just for fun, nothing is saved</p>
        <p className="text-sm font-semibold tabular-nums text-ink-faint">
          {total} votes{mine !== null && " · yours included"}
        </p>
      </div>

      <p className="display mt-5 text-3xl font-semibold leading-tight sm:text-4xl">Jollof, fried rice or ofada?</p>
      <p className="mt-1.5 text-ink-soft">
        {mine === null ? "Tap a column to vote, like your guests will." : "That's the whole thing. Your guests do exactly this."}
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5" role="group" aria-label="Pretend poll options">
        {options.map((o, i) => {
          const pct = Math.round((o.votes / total) * 100);
          const colour = seriesColour(i);
          const isMine = mine === i;
          return (
            <button
              key={o.label}
              type="button"
              onClick={() => vote(i)}
              disabled={mine !== null}
              aria-pressed={isMine}
              className={`group flex flex-col rounded-2xl border p-3 text-left transition-[border-color,transform] sm:p-4 ${
                isMine ? "border-indigo" : "border-line"
              } ${mine === null ? "hover:-translate-y-0.5 hover:border-line-strong" : "cursor-default"}`}
            >
              {/* A column that rises with the votes. */}
              <span className="relative flex h-36 items-end overflow-hidden rounded-xl bg-sunken sm:h-48">
                <span
                  className="w-full rounded-xl transition-[height] duration-700 ease-[var(--ease-settle)]"
                  style={{ height: `${Math.max(pct, 4)}%`, background: colour }}
                />
                <span
                  className="display absolute inset-x-0 top-2.5 text-center text-2xl font-semibold tabular-nums sm:text-4xl"
                  style={{ fontVariationSettings: '"opsz" 60' }}
                >
                  {pct}
                  <span className="text-base sm:text-xl">%</span>
                </span>
              </span>
              <span className="mt-3 flex items-center gap-2">
                <span
                  className="grid size-6 shrink-0 place-items-center rounded-md text-xs font-bold"
                  style={{ color: colour, background: `color-mix(in oklab, ${colour} 16%, transparent)` }}
                  aria-hidden
                >
                  {isMine ? <Check className="size-3.5" strokeWidth={3} /> : letter(i)}
                </span>
                <span className={`min-w-0 break-words text-sm font-bold leading-tight sm:text-base ${o.votes === top ? "text-ink" : "text-ink-soft"}`}>
                  {o.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {mine !== null && (
        <button
          type="button"
          onClick={reset}
          className="anim-rise mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Try again
        </button>
      )}
    </div>
  );
}
