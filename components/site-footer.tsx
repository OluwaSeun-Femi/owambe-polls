import { Mark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-ink-faint sm:px-6">
        <span className="inline-flex items-center gap-2">
          <Mark className="size-5" />
          <span>
            <span className="font-serif font-semibold text-ink-soft">dìbò</span> · Yoruba for &ldquo;to vote&rdquo;
          </span>
        </span>
        <span>Votes are anonymous. One vote per phone.</span>
      </div>
    </footer>
  );
}
