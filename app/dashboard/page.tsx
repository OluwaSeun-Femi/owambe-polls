import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { logOut } from "../actions";
import { CopyButton } from "./copy-button";
import { NewPollForm } from "./new-poll-form";
import { ToggleButton } from "./toggle-button";

export default function DashboardPage() {
  return (
    <main className="flex-1 bg-[#F7F1FF] font-sans text-[#240046]">
      <header className="bg-gradient-to-r from-[#7B2CBF] via-[#C9184A] to-[#FF6D00] px-4 py-5 text-white sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="text-2xl font-black uppercase tracking-tight drop-shadow-[0_3px_0_rgba(0,0,0,0.25)] sm:text-3xl"
          >
            Owambe <span className="text-[#FFD60A]">Polls</span>
          </Link>
          <Suspense fallback={<span className="text-sm font-semibold opacity-80">Loading…</span>}>
            <WhoAmI />
          </Suspense>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-8 sm:px-8">
        <NewPollForm />

        <section>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[#3C096C]">
            My polls
          </h2>
          <Suspense fallback={<p className="mt-4 font-semibold opacity-70">Loading your polls…</p>}>
            <MyPolls />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function WhoAmI() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-semibold sm:text-base">
        Logged in as <span className="font-black">{user.email}</span>
      </span>
      <form action={logOut}>
        <button className="h-10 rounded-full bg-white/20 px-4 text-sm font-black uppercase tracking-wide hover:bg-white/30">
          Log out
        </button>
      </form>
    </div>
  );
}

async function MyPolls() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Polls are readable by everyone, so here we filter to MY polls on purpose.
  const { data: polls, error } = await supabase
    .from("polls")
    .select("id, code, question, is_open, created_at")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="mt-4 rounded-xl bg-[#FFE3EC] px-4 py-3 font-bold text-[#C9184A]">
        Couldn&apos;t load your polls: {error.message}
      </p>
    );
  }

  if (!polls.length) {
    return (
      <p className="mt-4 rounded-2xl border-2 border-dashed border-[#C8B3EA] px-4 py-8 text-center font-semibold opacity-80">
        No polls yet. Make your first one above.
      </p>
    );
  }

  // Build full share links from the request's host, so they work on Vercel too.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  return (
    <ul className="mt-4 space-y-4">
      {polls.map((poll) => {
        const shareLink = `${origin}/p/${poll.code}`;
        return (
          <li
            key={poll.id}
            className="rounded-3xl bg-white p-5 shadow-[0_6px_0_rgba(60,9,108,0.10)] sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-black leading-tight sm:text-2xl">
                {poll.question}
              </h3>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-black uppercase tracking-wide ${
                  poll.is_open
                    ? "bg-[#D8F9EE] text-[#05795A]"
                    : "bg-[#ECE6F3] text-[#5A4A6E]"
                }`}
              >
                {poll.is_open ? "Open" : "Closed"}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={`/p/${poll.code}`}
                className="min-w-0 flex-1 truncate rounded-xl bg-[#F7F1FF] px-3 py-2.5 font-mono text-sm font-semibold text-[#7B2CBF] underline-offset-2 hover:underline"
              >
                {shareLink}
              </a>
              <CopyButton text={shareLink} />
              <Link
                href={`/p/${poll.code}/present`}
                className="inline-flex h-10 shrink-0 items-center rounded-full bg-[#FFD60A] px-5 text-sm font-black uppercase tracking-wide text-[#3C096C] shadow-[0_3px_0_#3C096C] active:translate-y-0.5 active:shadow-[0_1px_0_#3C096C]"
              >
                Present
              </Link>
              <ToggleButton pollId={poll.id} isOpen={poll.is_open} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
