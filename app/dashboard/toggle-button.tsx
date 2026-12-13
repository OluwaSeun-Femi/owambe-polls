"use client";

import { useTransition } from "react";
import { LoaderCircle, Lock, LockOpen } from "lucide-react";
import { toast } from "sonner";
import { setPollOpen } from "./actions";

export function ToggleButton({ pollId, isOpen }: { pollId: number; isOpen: boolean }) {
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const result = await setPollOpen(pollId, !isOpen);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });
  }

  const Icon = pending ? LoaderCircle : isOpen ? Lock : LockOpen;
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={`inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-sm font-bold transition-colors disabled:opacity-60 ${
        isOpen
          ? "border border-line-strong text-ink hover:border-clay hover:bg-clay-soft hover:text-clay"
          : "border border-leaf/40 text-leaf hover:bg-leaf-soft"
      }`}
    >
      <Icon className={`size-4 ${pending ? "animate-spin" : ""}`} aria-hidden />
      {pending ? (isOpen ? "Closing…" : "Reopening…") : isOpen ? "Close voting" : "Reopen"}
    </button>
  );
}
