"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Eye, EyeOff, LoaderCircle, Lock, Mail, ShieldCheck } from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { ThemeToggle } from "@/components/theme-toggle";
import { logIn, signUp, type AuthState } from "./actions";

type Kind = "logIn" | "signUp";
type Submit = { kind: Kind; formData: FormData };

const field =
  "h-12 w-full rounded-xl border border-line bg-paper pl-11 text-base text-ink placeholder:text-ink-faint/70 transition-colors focus:border-indigo focus:outline-none";

export default function LoginPage() {
  // One state for both buttons, so only the latest message shows.
  const [state, dispatch, pending] = useActionState(
    (prev: AuthState, { kind, formData }: Submit) =>
      kind === "logIn" ? logIn(prev, formData) : signUp(prev, formData),
    null,
  );
  const [kind, setKind] = useState<Kind>("logIn");
  const [showPassword, setShowPassword] = useState(false);

  const submit = (k: Kind) => (formData: FormData) => {
    setKind(k);
    dispatch({ kind: k, formData });
  };

  return (
    <main className="adire relative grid flex-1 place-items-center overflow-hidden px-4 py-10 sm:px-6">
      <div className="anim-rise relative w-full max-w-[420px] lg:max-w-5xl">
        <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <div className="flex items-center justify-between">
              <Link href="/" className="rounded-lg" aria-label="Dìbò home">
                <Wordmark />
              </Link>
              <ThemeToggle />
            </div>

            <h1 className="display mt-10 text-[2.25rem] font-semibold leading-[1.08] lg:text-[3.25rem]">
              Host the vote.
              <br />
              <span className="text-ink-soft">Let the room decide.</span>
            </h1>
            <p className="mt-4 max-w-md text-[16px] leading-7 text-ink-soft">
              Log in to make polls and put them on the big screen. Your guests never need an account.
            </p>

            <p className="mt-8 hidden max-w-sm items-start gap-2.5 text-sm leading-6 text-ink-faint lg:flex">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              Other hosts can use Dìbò too, but the database only lets you change or close your own polls.
            </p>
          </div>

          <form className="mt-8 space-y-4 rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-lg)] sm:p-8 lg:mt-0">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-faint" aria-hidden />
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  defaultValue={state?.email}
                  placeholder="you@example.com"
                  className={`${field} pr-3.5`}
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Password</span>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-faint" aria-hidden />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  minLength={8}
                  placeholder="At least 8 characters"
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-sunken hover:text-ink"
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              </div>
            </label>

            {state?.message && (
              <p
                key={state.message + kind}
                role="status"
                aria-live="polite"
                className="anim-shake rounded-xl bg-alarm-soft px-3.5 py-2.5 text-sm font-semibold text-alarm"
              >
                {state.message}
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                formAction={submit("logIn")}
                disabled={pending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo text-[15px] font-bold text-on-indigo transition-colors hover:bg-indigo-hover disabled:opacity-60"
              >
                {pending && kind === "logIn" && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                {pending && kind === "logIn" ? "Logging in…" : "Log in"}
              </button>
              <button
                formAction={submit("signUp")}
                disabled={pending}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong text-[15px] font-bold text-ink transition-colors hover:bg-sunken disabled:opacity-60"
              >
                {pending && kind === "signUp" && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
                {pending && kind === "signUp" ? "Creating account…" : "Create a host account"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
