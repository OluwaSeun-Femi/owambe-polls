import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Lock,
  MonitorPlay,
  QrCode as QrIcon,
  Radio,
  Smartphone,
  SquarePen,
  Webhook,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ResultBars, type Result } from "@/components/ResultBars";
import { LiveDot } from "@/components/live-dot";
import { QrCode } from "@/components/QrCode";

const SAMPLE: Result[] = [
  { option_id: 1, label: "Nigerian", position: 0, votes: 31 },
  { option_id: 2, label: "Ghanaian", position: 1, votes: 14 },
  { option_id: 3, label: "Mama Put", position: 2, votes: 9 },
];

const STEPS = [
  { icon: SquarePen, title: "Make a poll", body: "A question and two to six options. Takes under a minute." },
  { icon: QrIcon, title: "Show the QR code", body: "Put the Present screen on the projector. Guests scan it." },
  { icon: Radio, title: "Watch it move", body: "Bars move as votes land. Close it when the argument is settled." },
];

const PROMISES = [
  { icon: Smartphone, title: "No sign-up for guests", body: "Scan, tap, done. Only the host has an account." },
  { icon: BadgeCheck, title: "One vote per phone", body: "The database refuses a second vote, not just the website." },
  { icon: Lock, title: "Closed means closed", body: "Even a page left open on a phone can't sneak a vote in." },
  { icon: Webhook, title: "Results as data", body: "Every poll has a JSON link for bots, plus a CSV download." },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="adire relative overflow-hidden border-b border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-24">
            <div className="anim-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-sm font-semibold text-ink-soft">
                <span className="size-1.5 rounded-full bg-gold-bright" aria-hidden />
                Live polls for owambes, meetings and the family WhatsApp group
              </p>
              <h1 className="display mt-6 text-[clamp(2.75rem,7vw,5rem)] font-semibold leading-[1.02] text-ink">
                Settle it with a <em className="font-medium text-indigo">vote</em>.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-ink-soft">
                Whose jollof is best, what the DJ plays next, what colour to wear. Make a poll, put the QR
                code on the big screen, and let the room decide while everyone watches.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="group inline-flex h-13 items-center gap-2 rounded-2xl bg-indigo px-6 text-base font-bold text-on-indigo shadow-[var(--shadow-md)] transition-colors hover:bg-indigo-hover"
                >
                  Start a poll
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <a
                  href="#how"
                  className="inline-flex h-13 items-center rounded-2xl border border-line-strong px-5 text-base font-semibold text-ink transition-colors hover:bg-sunken"
                >
                  How it works
                </a>
              </div>
            </div>

            {/* A still of the Present screen, so people see what they're making. */}
            <div className="anim-rise relative [animation-delay:120ms]" aria-hidden>
              <div className="stage adire relative rotate-[1.25deg] rounded-[28px] border border-line bg-paper p-6 text-ink shadow-[var(--shadow-lg)] sm:p-8 sm:pb-24">
                <div className="flex items-center justify-between">
                  <LiveDot />
                  <span className="text-sm font-semibold text-ink-faint">54 votes</span>
                </div>
                <p className="display mt-4 text-3xl font-semibold leading-tight sm:text-4xl">Whose jollof wins?</p>
                <div className="mt-6">
                  <ResultBars results={SAMPLE} />
                </div>
              </div>
              <div className="absolute -bottom-16 -left-5 hidden w-32 rotate-[-4deg] rounded-2xl border border-line bg-surface p-2.5 shadow-[var(--shadow-lg)] sm:block">
                <div className="overflow-hidden rounded-lg bg-white p-1.5">
                  <QrCode value="dìbò: scan the QR code on the big screen to vote" />
                </div>
                <p className="mt-1.5 text-center text-xs font-bold text-ink-soft">Scan to vote</p>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">How it works</p>
          <h2 className="display mt-3 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            Three steps, one big screen.
          </h2>
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="relative rounded-3xl border border-line bg-surface p-7 shadow-[var(--shadow-sm)]">
                <span className="display absolute right-6 top-4 text-6xl font-semibold text-line" aria-hidden>
                  {i + 1}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-indigo-soft text-indigo">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-6 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-7 text-ink-soft">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Promises */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">Fair by design</p>
              <h2 className="display mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
                The database keeps the rules.
              </h2>
              <p className="mt-4 max-w-md leading-7 text-ink-soft">
                No uncle can vote twice and no cousin can sneak in a late vote. The rules live in Postgres,
                not in the page, so they hold even when someone gets clever.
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

        {/* Closing call */}
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <MonitorPlay className="mx-auto size-10 text-indigo" aria-hidden />
          <h2 className="display mx-auto mt-5 max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
            Your next argument deserves a scoreboard.
          </h2>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex h-13 items-center gap-2 rounded-2xl bg-indigo px-7 text-base font-bold text-on-indigo shadow-[var(--shadow-md)] transition-colors hover:bg-indigo-hover"
          >
            Start a poll
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
