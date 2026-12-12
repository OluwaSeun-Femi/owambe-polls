"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied!");
    } catch {
      // Some browsers block the clipboard; the link is still on screen.
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy"), 1500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="h-10 shrink-0 rounded-full border-2 border-[#7B2CBF] px-4 text-sm font-black uppercase text-[#7B2CBF] transition-colors hover:bg-[#F3ECFC]"
    >
      {label}
    </button>
  );
}
