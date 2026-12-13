import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Wordmark } from "./wordmark";
import { ThemeToggle } from "./theme-toggle";

/** The sticky top bar for public pages. Pass `right` to replace the default host link. */
export function SiteHeader({ right, minimal = false }: { right?: React.ReactNode; minimal?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="shrink-0 rounded-lg" aria-label="Dìbò home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {minimal ? null : right ?? (
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-[15px] font-semibold text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
            >
              <LayoutDashboard className="size-4" aria-hidden />
              <span>Host dashboard</span>
            </Link>
          )}
          {!minimal && <span className="mx-1 h-6 w-px bg-line" aria-hidden />}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
