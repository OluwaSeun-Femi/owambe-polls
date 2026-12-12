"use client";

import { useState, useTransition } from "react";
import { setPollOpen } from "./actions";

export function ToggleButton({ pollId, isOpen }: { pollId: number; isOpen: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    setError(null);
    startTransition(async () => {
      const result = await setPollOpen(pollId, !isOpen);
      if (!result.ok) setError(result.message);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={`h-10 shrink-0 rounded-full px-5 text-sm font-black uppercase tracking-wide transition-colors disabled:opacity-60 ${
          isOpen
            ? "bg-[#C9184A] text-white hover:bg-[#A4133C]"
            : "border-2 border-[#05795A] text-[#05795A] hover:bg-[#D8F9EE]"
        }`}
      >
        {pending ? (isOpen ? "Closing…" : "Reopening…") : isOpen ? "Close voting" : "Reopen"}
      </button>
      {error && (
        <p role="status" className="w-full rounded-xl bg-[#FFE3EC] px-4 py-2.5 text-sm font-bold text-[#C9184A]">
          {error}
        </p>
      )}
    </>
  );
}
