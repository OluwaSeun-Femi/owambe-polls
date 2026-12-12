// Plain results display: a bar, the votes and the percentage for each option.
// No data fetching here, so it works on the server and in client components.

import { CrownIcon } from "./icons";

export type Result = {
  option_id: number;
  label: string;
  position: number;
  votes: number;
};

const COLOURS = ["#FF006E", "#FFD60A", "#00F5D4", "#7B2CBF", "#FF6D00", "#3A86FF"];

export function ResultBars({
  results,
  mine,
  big = false,
}: {
  results: Result[];
  mine?: number | null; // the option this browser voted for
  big?: boolean; // projector size
}) {
  const total = results.reduce((sum, r) => sum + r.votes, 0);
  const top = Math.max(0, ...results.map((r) => r.votes));

  return (
    <ul className={big ? "space-y-6" : "space-y-4"}>
      {results.map((r, i) => {
        const pct = total ? Math.round((r.votes / total) * 100) : 0;
        const leading = total > 0 && r.votes === top;
        return (
          <li key={r.option_id}>
            <div
              className={`mb-1.5 flex items-baseline justify-between gap-3 font-black ${
                big ? "text-3xl sm:text-5xl" : "text-lg sm:text-xl"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">{r.label}</span>
                {leading && (
                  <CrownIcon
                    size={big ? 36 : 20}
                    className="shrink-0 text-[#FFD60A] drop-shadow-[0_2px_0_rgba(0,0,0,0.3)]"
                  />
                )}
                {mine === r.option_id && (
                  <span className="shrink-0 rounded-full bg-white/25 px-2 py-0.5 align-middle text-xs uppercase tracking-wide">
                    Your vote
                  </span>
                )}
              </span>
              <span className="shrink-0 tabular-nums">
                {pct}%{" "}
                <span className={big ? "text-xl opacity-80 sm:text-3xl" : "text-sm opacity-80"}>
                  ({r.votes} {r.votes === 1 ? "vote" : "votes"})
                </span>
              </span>
            </div>
            <div
              className={`overflow-hidden rounded-full bg-black/25 ${big ? "h-12 sm:h-16" : "h-7"}`}
            >
              <div
                className="bar-grow h-full rounded-full transition-[width] duration-700 ease-out"
                style={{ width: `${pct}%`, background: COLOURS[i % COLOURS.length] }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
