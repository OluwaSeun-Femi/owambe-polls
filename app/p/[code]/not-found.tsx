import Link from "next/link";
import { SearchXIcon } from "@/components/icons";

export default function PollNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#7B2CBF] via-[#C9184A] to-[#FF6D00] px-6 py-16 text-center font-sans text-white">
      <SearchXIcon size={88} className="text-[#FFD60A] drop-shadow-[0_4px_0_rgba(0,0,0,0.25)]" />
      <h1 className="mt-4 text-5xl font-black uppercase tracking-tight sm:text-7xl">
        Poll not found
      </h1>
      <p className="mt-4 max-w-md text-xl font-semibold">
        Check the link or scan the QR code on the big screen again.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-14 items-center rounded-full bg-[#FFD60A] px-8 text-lg font-black uppercase text-[#3C096C] shadow-[0_5px_0_#3C096C]"
      >
        Home
      </Link>
    </main>
  );
}
