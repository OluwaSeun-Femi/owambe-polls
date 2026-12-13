// Plain results display: a bar, the votes and the percentage for each option.
// No data fetching here, so live and static views can share it.

import { Check, Crown } from "lucide-react";

export type Result = {
  option_id: number;
  label: string;
  position: number;
  votes: number;
};

/** The bar colour for the nth option (CSS variables, so they follow the theme). */
export const seriesColour = (i: number) => `var(--s${(i % 6) + 1})`;
export const letter = (i: number) => String.fromCharCode(65 + i);

export function ResultBars({
  results,
  mine,
  big = false,
  hidden = false,
}: {
  results: Result[];
  mine?: number | null; // the option this browser voted for
  big?: boolean; // projector size
  hidden?: boolean; // keep the room in suspense: labels only, no numbers or bars
}) {
  const total = results.reduce((sum, r) => sum + r.votes, 0);
  const top = Math.max(0, ...results.map((r) => r.votes));

  return (
    <ul className={big ? "space-y-7" : "space-y-5"}>
      {results.map((r, i) => {
        const pct = total ? Math.round((r.votes / total) * 100) : 0;
        const leading = !hidden && total > 0 && r.votes === top;
        const colour = seriesColour(i);
        return (
          <li key={r.option_id}>
            <div className="flex items-end justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid shrink-0 place-items-center rounded-lg font-bold ${
                    big ? "size-11 text-xl" : "size-7 text-sm"
                  }`}
                  style={{ color: colour, background: `color-mix(in oklab, ${colour} 16%, transparent)` }}
                  aria-hidden
                >
                  {letter(i)}
                </span>
                <span
                  className={`truncate font-semibold ${big ? "text-3xl lg:text-4xl" : "text-[17px]"} ${
                    leading ? "text-ink" : "text-ink-soft"
                  }`}
                >
                  {r.label}
                </span>
                {leading && (
                  <Crown
                    className={`shrink-0 fill-gold-bright/30 text-gold ${big ? "size-8" : "size-[18px]"}`}
                    aria-label="Leading"
                  />
                )}
                {mine === r.option_id && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-soft px-1.5 py-1 sm:px-2 sm:py-0.5 text-xs font-bold text-indigo">
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                    <span className={big ? "" : "max-sm:sr-only"}>Your vote</span>
                  </span>
                )}
              </div>
              {!hidden && (
                <div className="shrink-0 text-right tabular-nums">
                  <span
                    className={`font-serif font-semibold ${big ? "text-5xl lg:text-6xl" : "text-2xl"}`}
                    style={{ fontVariationSettings: '"opsz" 60' }}
                  >
                    {pct}
                    <span className={big ? "text-3xl" : "text-base"}>%</span>
                  </span>
                  <span className={`ml-2 text-ink-faint ${big ? "text-xl" : "text-sm"}`}>
                    {r.votes} {r.votes === 1 ? "vote" : "votes"}
                  </span>
                </div>
              )}
            </div>
            <div
              className={`mt-2.5 overflow-hidden rounded-full bg-sunken ${big ? "h-7" : "h-3"}`}
              role="presentation"
            >
              <div
                className="bar-grow h-full rounded-full transition-[width] duration-700 ease-[var(--ease-settle)]"
                style={{ width: hidden ? "0%" : `${pct}%`, background: colour }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
