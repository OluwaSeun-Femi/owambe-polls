"use client";

import { useActionState } from "react";
import { createPoll } from "./actions";

const SLOTS = [0, 1, 2, 3, 4, 5];

export function NewPollForm() {
  const [state, formAction, pending] = useActionState(createPoll, null);
  const values = state?.ok ? undefined : state?.values;

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_8px_0_rgba(60,9,108,0.12)] sm:p-7"
    >
      <h2 className="text-2xl font-black uppercase tracking-tight text-[#3C096C]">
        New poll
      </h2>

      <label className="block">
        <span className="mb-1.5 block text-sm font-bold">Question</span>
        <input
          name="question"
          defaultValue={values?.question}
          maxLength={120}
          placeholder="Whose jollof wins?"
          className="h-12 w-full rounded-xl border-2 border-[#E0D4F5] px-4 text-base placeholder:text-[#240046]/40 focus:border-[#7B2CBF] focus:outline-none"
        />
      </label>

      <fieldset>
        <legend className="mb-1.5 text-sm font-bold">
          Options <span className="font-medium text-[#240046]/60">(2 to 6; leave extras empty)</span>
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {SLOTS.map((i) => (
            <input
              key={i}
              name="option"
              defaultValue={values?.options[i]}
              maxLength={60}
              placeholder={`Option ${i + 1}`}
              aria-label={`Option ${i + 1}`}
              className="h-12 w-full rounded-xl border-2 border-[#E0D4F5] px-4 text-base placeholder:text-[#240046]/40 focus:border-[#7B2CBF] focus:outline-none"
            />
          ))}
        </div>
      </fieldset>

      <button
        disabled={pending}
        className="h-14 w-full rounded-full bg-[#FFD60A] text-lg font-black uppercase tracking-wide text-[#3C096C] shadow-[0_5px_0_#3C096C] transition-transform active:translate-y-1 active:shadow-[0_2px_0_#3C096C] disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {pending ? "Creating…" : "Create poll"}
      </button>

      {state?.message && (
        <p
          key={state.message + String(state.ok)}
          role="status"
          aria-live="polite"
          className={`rounded-xl px-4 py-3 text-sm font-bold ${
            state.ok ? "bg-[#D8F9EE] text-[#05795A]" : "bg-[#FFE3EC] text-[#C9184A]"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
