import Link from "next/link";

const confetti = [
  "left-[6%] top-[12%] size-5 rotate-12 bg-[#FFD60A]",
  "left-[82%] top-[9%] size-7 -rotate-12 rounded-full bg-[#00F5D4]",
  "left-[14%] top-[78%] size-6 rotate-45 bg-[#FF006E]",
  "left-[88%] top-[70%] size-5 rounded-full bg-[#FFD60A]",
  "left-[48%] top-[6%] size-4 rotate-45 bg-white/80",
  "left-[70%] top-[88%] size-6 -rotate-6 bg-[#00F5D4]",
  "left-[30%] top-[92%] size-4 rounded-full bg-white/70",
];

export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#7B2CBF] via-[#C9184A] to-[#FF6D00] px-6 py-16 font-sans text-white">
      {/* Party confetti in the background. */}
      {confetti.map((c) => (
        <span
          key={c}
          aria-hidden
          className={`pointer-events-none absolute animate-bounce rounded-sm opacity-90 [animation-duration:2.6s] ${c}`}
        />
      ))}

      <div className="relative flex max-w-4xl flex-col items-center text-center">
        <p className="rounded-full bg-black/25 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.2em] text-[#FFD60A] sm:text-base">
          End-of-year owambe
        </p>

        <h1 className="mt-6 text-[clamp(3.5rem,15vw,9rem)] font-black uppercase leading-[0.85] tracking-tight drop-shadow-[0_6px_0_rgba(0,0,0,0.25)]">
          Owambe
          <span className="block text-[#FFD60A]">Polls</span>
        </h1>

        <p className="mt-8 max-w-xl text-xl font-semibold leading-snug sm:text-3xl">
          Make a poll. Show the QR code. Watch the votes roll in.
        </p>

        <Link
          href="/dashboard"
          className="mt-10 inline-flex h-16 w-full max-w-xs items-center justify-center rounded-full bg-[#FFD60A] px-10 text-xl font-black uppercase tracking-wide text-[#3C096C] shadow-[0_8px_0_#3C096C] transition-transform hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_3px_0_#3C096C] sm:h-20 sm:max-w-sm sm:text-2xl"
        >
          Start a poll
        </Link>
      </div>
    </main>
  );
}
