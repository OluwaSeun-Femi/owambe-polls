"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, startTransition } from "react";
import { LoaderCircle, MonitorPlay, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { letter, seriesColour } from "@/components/ResultBars";
import { createPoll, type PollState } from "./actions";

const MAX_OPTIONS = 6;
const EMPTY = ["", "", ""];

// Quick starts for the usual owambe arguments.
const TEMPLATES = [
  { question: "Whose jollof wins?", options: ["Nigerian", "Ghanaian", "Mama Put"] },
  { question: "What should the DJ play next?", options: ["Afrobeats", "Amapiano", "Highlife", "Fuji"] },
  { question: "Aso-ebi colour for next year?", options: ["Emerald", "Wine", "Gold", "Royal blue"] },
  { question: "Small chops or suya?", options: ["Small chops", "Suya"] },
];

const chars = (s: string) => [...s].length;

export function NewPollForm() {
  const [state, formAction, pending] = useActionState(createPoll, null);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(EMPTY);

  // A new answer from the server: clear the form after a success.
  const [seen, setSeen] = useState<PollState>(null);
  if (state !== seen) {
    setSeen(state);
    if (state?.ok) {
      setQuestion("");
      setOptions(EMPTY);
    }
  }

  useEffect(() => {
    if (state?.ok) toast.success("Poll created", { description: "It's at the top of your list." });
  }, [state]);

  // Spot repeated options as you type (the server checks again).
  const keys = options.map((o) => o.trim().toLowerCase());
  const isDuplicate = (i: number) => keys[i] !== "" && keys.indexOf(keys[i]) !== i;

  const setOption = (i: number, value: string) =>
    setOptions((all) => all.map((o, j) => (j === i ? value : o)));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="rounded-3xl border border-line bg-surface p-5 shadow-[var(--shadow-sm)] sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="display text-2xl font-semibold">New poll</h2>
        <span className="text-xs font-semibold text-ink-faint">2 to 6 options</span>
      </div>

      <div className="mt-4">
        <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">
          <Sparkles className="size-3.5 text-gold" aria-hidden />
          Quick starts
        </p>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.question}
              type="button"
              onClick={() => {
                setQuestion(t.question);
                setOptions([...t.options, ...(t.options.length < 3 ? [""] : [])]);
              }}
              className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm font-semibold text-ink-soft transition-colors hover:border-indigo hover:text-indigo"
            >
              {t.question}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-6 block">
        <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold">
          Question
          <span className={`text-xs tabular-nums ${chars(question) > 110 ? "text-clay" : "text-ink-faint"}`}>
            {chars(question)}/120
          </span>
        </span>
        <input
          name="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={120}
          placeholder="Whose jollof wins?"
          className="h-12 w-full rounded-xl border border-line bg-paper px-4 text-base placeholder:text-ink-faint/70 focus:border-indigo focus:outline-none"
        />
      </label>

      <fieldset className="mt-5">
        <legend className="mb-1.5 text-sm font-semibold">Options</legend>
        <ul className="space-y-2.5">
          {options.map((value, i) => (
            <li key={i} className="flex items-center gap-2">
              <span
                className="grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold"
                style={{ color: seriesColour(i), background: `color-mix(in oklab, ${seriesColour(i)} 14%, transparent)` }}
                aria-hidden
              >
                {letter(i)}
              </span>
              <input
                name="option"
                value={value}
                onChange={(e) => setOption(i, e.target.value)}
                maxLength={60}
                placeholder={`Option ${letter(i)}`}
                aria-label={`Option ${letter(i)}`}
                aria-invalid={isDuplicate(i) || undefined}
                className={`h-11 w-full rounded-xl border bg-paper px-3.5 text-base placeholder:text-ink-faint/70 focus:outline-none ${
                  isDuplicate(i) ? "border-clay focus:border-clay" : "border-line focus:border-indigo"
                }`}
              />
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => setOptions((all) => all.filter((_, j) => j !== i))}
                  aria-label={`Remove option ${letter(i)}`}
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-sunken hover:text-ink"
                >
                  <X className="size-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
        {options.some((_, i) => isDuplicate(i)) && (
          <p className="mt-2 text-sm font-semibold text-clay">Two options are the same.</p>
        )}
        {options.length < MAX_OPTIONS && (
          <button
            type="button"
            onClick={() => setOptions((all) => [...all, ""])}
            className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-indigo transition-colors hover:bg-indigo-soft"
          >
            <Plus className="size-4" aria-hidden />
            Add option
          </button>
        )}
      </fieldset>

      <button
        disabled={pending}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo text-[15px] font-bold text-on-indigo shadow-[var(--shadow-sm)] transition-colors hover:bg-indigo-hover disabled:opacity-60"
      >
        {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
        {pending ? "Creating…" : "Create poll"}
      </button>

      {state?.message && (
        <div
          key={state.message + String(state.ok)}
          role="status"
          aria-live="polite"
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
            state.ok ? "bg-leaf-soft text-leaf" : "anim-shake bg-alarm-soft text-alarm"
          }`}
        >
          <span>{state.message}</span>
          {state.ok && state.code && (
            <Link
              href={`/p/${state.code}/present`}
              className="inline-flex items-center gap-1.5 font-bold underline-offset-2 hover:underline"
            >
              <MonitorPlay className="size-4" aria-hidden />
              Present it now
            </Link>
          )}
        </div>
      )}
    </form>
  );
}
