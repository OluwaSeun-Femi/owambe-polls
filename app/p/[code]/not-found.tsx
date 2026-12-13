import Link from "next/link";
import { SearchX } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export default function PollNotFound() {
  return (
    <>
      <SiteHeader minimal />
      <main className="adire flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-clay-soft text-clay">
          <SearchX className="size-8" aria-hidden />
        </span>
        <h1 className="display mt-6 text-4xl font-semibold sm:text-5xl">Poll not found</h1>
        <p className="mt-3 max-w-sm text-lg leading-7 text-ink-soft">
          That code doesn&apos;t match any poll. Check the link, or scan the QR code on the big screen again.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-12 items-center rounded-xl border border-line-strong px-5 font-bold transition-colors hover:bg-sunken"
        >
          Go to the home page
        </Link>
      </main>
    </>
  );
}
