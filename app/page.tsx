import Link from "next/link";
import { ArrowDown, ArrowRight, BadgeCheck, Lock, Smartphone, Webhook } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TryPoll } from "@/components/try-poll";

// The evening, as an owambe programme card.
const PROGRAMME = [
  {
    when: "Before the party",
    what: "Write the question",
    body: "Two to six options. Or tap a quick start: jollof, the DJ, next year's aso-ebi.",
  },
  {
    when: "When the MC calls it",
    what: "Put the QR on the big screen",
    body: "Guests scan with their phones and tap once. No app, no sign-up, no wahala.",
  },
  {
    when: "Before the small chops run out",
    what: "Close voting, crown the winner",
    body: "The screen names the winner. Hide the bars first if you want a drumroll.",
  },
];

const PROMISES = [
  { icon: Smartphone, title: "No sign-up for guests", body: "Scan, tap, done. Only the host has an account." },
  { icon: BadgeCheck, title: "One vote per phone", body: "The database refuses a second vote, not just the website." },
  { icon: Lock, title: "Closed means closed", body: "Even a page left open on a phone can't sneak a vote in." },
  { icon: Webhook, title: "Results as data", body: "Every poll has a JSON link for bots, plus a CSV download." },
];

const ARGUMENTS = [
  "Whose jollof wins?",
  "Who gets the last piece of meat?",
  "Aso-ebi: emerald or wine?",
  "Afrobeats or Amapiano next?",
  "Small chops or suya?",
  "Which uncle gives the longest speech?",
  "Where do we go in December?",
  "Is it too early for Christmas songs?",
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: a statement, then a poll you can actually tap. */}
        <section className="adire border-b border-line">
          <div className="mx-auto max-w-5xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pb-24">
            <div className="anim-rise text-center">
              <p className="text-sm font-semibold text-ink-faint">
                <span className="font-serif text-base font-semibold text-ink">dìbò</span>
                <span className="mx-2 text-line-strong">/</span>
                <span className="italic">dee-boh</span>
                <span className="mx-2 text-line-strong">/</span>
                Yoruba, &ldquo;to vote&rdquo;
              </p>
              <h1 className="display mx-auto mt-6 max-w-4xl text-[clamp(2.6rem,7.5vw,5.6rem)] font-semibold leading-[1]">
                Every owambe has an argument.{" "}
                <em className="font-medium text-indigo">Settle it with a vote.</em>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-ink-soft">
                Put one question on the big screen. The whole hall votes from their phones, and everyone watches the
                answer arrive.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <Link
                  href="/dashboard"
                  className="group inline-flex h-13 items-center gap-2 rounded-2xl bg-indigo px-6 text-base font-bold text-on-indigo shadow-[var(--shadow-md)] transition-colors hover:bg-indigo-hover"
                >
                  Host a poll
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <a
                  href="#try"
                  className="inline-flex items-center gap-1.5 text-base font-bold text-ink underline decoration-line-strong decoration-2 underline-offset-[6px] transition-colors hover:decoration-indigo"
                >
                  Or try one right here
                  <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>
            </div>

            <div id="try" className="anim-rise mt-14 scroll-mt-24 [animation-delay:120ms]">
              <TryPoll />
            </div>
          </div>
        </section>

        {/* Order of events, printed like the programme card at a party. */}
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <div className="relative rounded-[32px] border-4 border-double border-line-strong bg-surface px-6 py-10 sm:px-12 sm:py-14">
            <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-gold">The programme</p>
            <h2 className="display mt-3 text-center text-4xl font-semibold sm:text-5xl">Order of events</h2>
            <span className="mx-auto mt-5 block h-px w-16 bg-gold-bright" aria-hidden />
            <ol className="mt-10 space-y-9">
              {PROGRAMME.map(({ when, what, body }, i) => (
                <li key={what} className="grid grid-cols-[auto_1fr] gap-x-5">
                  <span className="display row-span-2 w-12 text-right text-4xl font-semibold leading-none text-line-strong sm:w-14">
                    {["i", "ii", "iii"][i]}.
                  </span>
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-xl font-bold">{what}</span>
                    <span className="text-sm font-semibold italic text-clay">{when}</span>
                  </p>
                  <p className="mt-1 leading-7 text-ink-soft">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Fair by design */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">Fair by design</p>
              <h2 className="display mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
                No uncle votes twice.
              </h2>
              <p className="mt-4 max-w-md leading-7 text-ink-soft">
                The rules live in the database, not in the page, so they hold even when someone gets clever with a
                page they left open.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {PROMISES.map(({ icon: Icon, title, body }) => (
                <li key={title} className="rounded-3xl border border-line bg-paper p-6">
                  <Icon className="size-6 text-gold" aria-hidden />
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 leading-7 text-ink-soft">{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Arguments worth settling: a slow ticker, then the way in. */}
        <section className="py-20">
          <p className="px-4 text-center text-sm font-bold uppercase tracking-[0.16em] text-clay">Arguments worth settling</p>
          <div className="marquee mt-8 overflow-hidden" aria-hidden>
            <div className="marquee-track flex w-max gap-3">
              {[...ARGUMENTS, ...ARGUMENTS].map((q, i) => (
                <span
                  key={i}
                  className={`display whitespace-nowrap rounded-full ${i >= ARGUMENTS.length ? "marquee-dup" : ""} border border-line bg-surface px-5 py-2.5 text-xl font-medium text-ink-soft`}
                >
                  {q}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center gap-3 px-4 text-center">
            <p className="display text-3xl font-semibold sm:text-4xl">Got one of your own?</p>
            <Link
              href="/dashboard"
              className="group mt-2 inline-flex h-13 items-center gap-2 rounded-2xl bg-indigo px-6 text-base font-bold text-on-indigo shadow-[var(--shadow-md)] transition-colors hover:bg-indigo-hover"
            >
              Host a poll
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
