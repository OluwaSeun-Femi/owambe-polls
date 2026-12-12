"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { logIn, signUp, type AuthState } from "./actions";

type Kind = "logIn" | "signUp";
type Submit = { kind: Kind; formData: FormData };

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
    <main className="flex flex-1 items-center justify-center bg-gradient-to-br from-[#7B2CBF] via-[#C9184A] to-[#FF6D00] px-4 py-10 font-sans">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="block text-center text-4xl font-black uppercase leading-none tracking-tight text-white drop-shadow-[0_4px_0_rgba(0,0,0,0.25)] sm:text-5xl"
        >
          Owambe <span className="text-[#FFD60A]">Polls</span>
        </Link>
        <p className="mt-3 text-center text-lg font-semibold text-white/90">
          Hosts log in here. Guests just scan and vote.
        </p>

        <form className="mt-8 space-y-4 rounded-3xl bg-white p-6 text-[#240046] shadow-[0_10px_0_rgba(0,0,0,0.2)] sm:p-8">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              required
              defaultValue={state?.email}
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl border-2 border-[#E0D4F5] bg-white px-4 text-base placeholder:text-[#240046]/40 focus:border-[#7B2CBF] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">Password</span>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                className="h-12 w-full rounded-xl border-2 border-[#E0D4F5] bg-white pl-4 pr-20 text-base placeholder:text-[#240046]/40 focus:border-[#7B2CBF] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-sm font-bold text-[#7B2CBF] hover:bg-[#F3ECFC]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {state?.message && (
            <p
              key={state.message + kind}
              role="status"
              aria-live="polite"
              className="rounded-xl bg-[#FFE3EC] px-4 py-3 text-sm font-bold text-[#C9184A]"
            >
              {state.message}
            </p>
          )}

          <div className="space-y-3 pt-1">
            <button
              formAction={submit("logIn")}
              disabled={pending}
              className="h-14 w-full rounded-full bg-[#FFD60A] text-lg font-black uppercase tracking-wide text-[#3C096C] shadow-[0_5px_0_#3C096C] transition-transform active:translate-y-1 active:shadow-[0_2px_0_#3C096C] disabled:opacity-60"
            >
              {pending && kind === "logIn" ? "Logging in…" : "Log in"}
            </button>
            <button
              formAction={submit("signUp")}
              disabled={pending}
              className="h-14 w-full rounded-full border-2 border-[#7B2CBF] text-lg font-black uppercase tracking-wide text-[#7B2CBF] transition-colors hover:bg-[#F3ECFC] disabled:opacity-60"
            >
              {pending && kind === "signUp" ? "Creating account…" : "Sign up"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
