"use client";

import { useActionState, useState } from "react";
import { LiveResults } from "@/components/LiveResults";
import type { Result } from "@/components/ResultBars";
import { CheckCircleIcon, LockIcon } from "@/components/icons";
import { vote } from "./actions";

type Option = { id: number; label: string };

const BUTTONS = [
  "bg-[#FF006E] text-white shadow-[0_6px_0_#9D0045]",
  "bg-[#FFD60A] text-[#3C096C] shadow-[0_6px_0_#B39200]",
  "bg-[#00F5D4] text-[#073B3A] shadow-[0_6px_0_#00A88F]",
  "bg-white text-[#7B2CBF] shadow-[0_6px_0_#C8B3EA]",
  "bg-[#FF6D00] text-white shadow-[0_6px_0_#A34600]",
  "bg-[#3A86FF] text-white shadow-[0_6px_0_#1F4F99]",
];

const CONFETTI = ["#FFD60A", "#00F5D4", "#FF006E", "#FFFFFF", "#3A86FF", "#FF6D00"];

export function PollClient({
  pollId,
  options,
  isOpen,
  initialResults,
  initialMine,
}: {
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

  return (
    <div className="mt-8">
      {state?.ok && <Celebration />}

      {state?.message && (
        <p
          key={state.message}
          role="status"
          aria-live="polite"
          className={`pop-in mb-5 flex items-center justify-center gap-2.5 rounded-2xl px-5 py-4 text-center text-xl font-black ${
            state.ok ? "bg-[#00F5D4] text-[#073B3A]" : "bg-white text-[#C9184A]"
          }`}
        >
          {state.ok && <CheckCircleIcon size={28} className="shrink-0" />}
          {state.message}
        </p>
      )}

      {closed && (
        <p className="mb-5 flex items-center justify-center gap-2.5 rounded-2xl bg-black/30 px-5 py-4 text-center text-2xl font-black uppercase tracking-wide">
          <LockIcon size={28} className="shrink-0 text-[#FFD60A]" />
          Voting is closed
        </p>
      )}

      {results ? (
        <div className="rounded-3xl bg-black/20 p-5 sm:p-7">
          <LiveResults pollId={pollId} initialResults={results} mine={mine} />
        </div>
      ) : (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="poll_id" value={pollId} />
          {options.map((o, i) => (
            <button
              key={o.id}
              name="option_id"
              value={o.id}
              disabled={pending}
              onClick={() => setPicked(o.id)}
              className={`min-h-20 w-full rounded-3xl px-6 py-5 text-left text-2xl font-black transition-transform active:translate-y-1.5 active:shadow-none disabled:opacity-70 sm:text-3xl ${
                BUTTONS[i % BUTTONS.length]
              }`}
            >
              {pending && picked === o.id ? "Voting…" : o.label}
            </button>
          ))}
        </form>
      )}
    </div>
  );
}

function Celebration() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="confetti-fall absolute top-0 block h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: CONFETTI[i % CONFETTI.length],
            animationDelay: `${(i % 9) * 0.12}s`,
            animationDuration: `${1.8 + (i % 5) * 0.3}s`,
          }}
        />
      ))}
    </div>
  );
}
