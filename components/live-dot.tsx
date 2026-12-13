/** A small breathing dot that says "this is updating live". */
export function LiveDot({ label = "Live", tone = "leaf" }: { label?: string; tone?: "leaf" | "alarm" }) {
  const colour = tone === "leaf" ? "bg-leaf" : "bg-alarm";
  return (
    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
      <span className="relative inline-flex size-2">
        <span className={`live-ping absolute inset-0 rounded-full ${colour}`} />
        <span className={`relative inline-flex size-2 rounded-full ${colour}`} />
      </span>
      {label}
    </span>
  );
}
