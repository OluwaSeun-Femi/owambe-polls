/**
 * Dìbò ("to vote" in Yoruba). The mark is three result bars rising out of a ballot
 * slot, in adire indigo, clay and coral-bead gold.
 */
export function Mark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--indigo)" />
      <rect x="8" y="15" width="4.5" height="10" rx="2.25" fill="var(--on-indigo)" opacity="0.92" />
      <rect x="13.75" y="9" width="4.5" height="16" rx="2.25" fill="var(--gold-bright)" />
      <rect x="19.5" y="12.5" width="4.5" height="12.5" rx="2.25" fill="var(--on-indigo)" opacity="0.6" />
    </svg>
  );
}

export function Wordmark({ size = "md" }: { size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark className={size === "lg" ? "size-9" : "size-7"} />
      <span
        className={`font-serif font-semibold tracking-[-0.015em] text-ink ${size === "lg" ? "text-[28px]" : "text-[22px]"}`}
        style={{ fontVariationSettings: '"opsz" 36' }}
      >
        dìbò
      </span>
    </span>
  );
}
