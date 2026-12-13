"use client";

import { useCallback, useEffect, useState } from "react";
import { Crown, Download, Eye, EyeOff, Lock, Maximize, Minimize, Plus } from "lucide-react";
import { useLiveResults } from "@/components/LiveResults";
import { ResultBars, type Result } from "@/components/ResultBars";
import { QrCode } from "@/components/QrCode";
import { AnimatedNumber } from "@/components/animated-number";
import { LiveDot } from "@/components/live-dot";
import { Wordmark } from "@/components/wordmark";

export function PresentStage({
  code,
  host,
  voteLink,
  pollId,
  question,
  initialOpen,
  initialResults,
}: {
  code: string;
  host: string;
  voteLink: string;
  pollId: number;
  question: string;
  initialOpen: boolean;
  initialResults: Result[];
}) {
  const { results, isOpen, total, pulse } = useLiveResults(pollId, initialResults, initialOpen);
  const [hidden, setHidden] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  // Keyboard shortcuts for the host at the laptop: F = full screen, R = reveal/hide results.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "f" || e.key === "F") toggleFullscreen();
      if (e.key === "r" || e.key === "R") setHidden((h) => !h);
    };
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, [toggleFullscreen]);

  function downloadQr() {
    const svg = document.getElementById("vote-qr");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `dibo-${code}-qr.svg` });
    a.click();
    URL.revokeObjectURL(url);
  }

  // When voting is closed, crown the winner (unless it's a tie or nobody voted).
  const top = Math.max(0, ...results.map((r) => r.votes));
  const leaders = results.filter((r) => r.votes === top);
  const winner = !isOpen && !hidden && total > 0 && leaders.length === 1 ? leaders[0] : null;

  return (
    <div className="flex flex-1 flex-col px-6 py-6 sm:px-10 lg:px-14 lg:py-8">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-5">
          <Wordmark />
          {isOpen ? (
            <LiveDot label="Live" />
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
              <Lock className="size-3.5" aria-hidden /> Closed
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-60 transition-opacity hover:opacity-100 focus-within:opacity-100">
          <StageButton onClick={() => setHidden((h) => !h)} label={hidden ? "Reveal results (R)" : "Hide results (R)"}>
            {hidden ? <Eye className="size-[18px]" /> : <EyeOff className="size-[18px]" />}
          </StageButton>
          <StageButton onClick={downloadQr} label="Download QR code">
            <Download className="size-[18px]" />
          </StageButton>
          <StageButton onClick={toggleFullscreen} label={fullscreen ? "Exit full screen (F)" : "Full screen (F)"}>
            {fullscreen ? <Minimize className="size-[18px]" /> : <Maximize className="size-[18px]" />}
          </StageButton>
        </div>
      </div>

      <div className="mt-8 grid flex-1 items-start gap-10 lg:mt-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-16 xl:grid-cols-[minmax(0,26rem)_1fr]">
        {/* Join panel */}
        <aside className="flex flex-col items-center gap-5 lg:sticky lg:top-8">
          <div
            className={`w-full max-w-[min(72vw,26rem)] rounded-[28px] bg-white p-5 shadow-[var(--shadow-lg)] transition-opacity ${
              isOpen ? "" : "opacity-35"
            }`}
          >
            <QrCode id="vote-qr" value={voteLink} />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-ink-faint">
              {isOpen ? "Scan to vote, or visit" : "Voting has closed"}
            </p>
            <p className="mt-2 break-all font-mono text-xl font-bold text-gold sm:text-2xl">
              {host}/p/{code}
            </p>
          </div>
        </aside>

        {/* Question and results */}
        <section className="min-w-0">
          <h1 className="display text-[clamp(2.5rem,5.2vw,5.5rem)] font-semibold leading-[1.02]">{question}</h1>

          <div className="mt-6 flex items-center gap-4">
            <p className="display flex items-baseline gap-3 text-3xl font-semibold text-ink-soft sm:text-4xl">
              <AnimatedNumber value={total} className="tabular-nums text-ink" />
              {total === 1 ? "vote" : "votes"}
            </p>
            {pulse > 0 && isOpen && (
              <span
                key={pulse}
                className="anim-rise inline-flex items-center gap-1 rounded-full bg-leaf-soft px-3 py-1 text-base font-bold text-leaf"
              >
                <Plus className="size-4" strokeWidth={3} aria-hidden />
                new vote
              </span>
            )}
          </div>

          {!isOpen && (
            <div className="anim-rise mt-8 flex items-center gap-4 rounded-3xl border border-gold/30 bg-gold-soft px-6 py-5">
              {winner ? (
                <>
                  <Crown className="size-12 shrink-0 fill-gold-bright/25 text-gold-bright" aria-hidden />
                  <p className="display text-3xl font-semibold leading-tight sm:text-5xl">
                    {winner.label} <span className="text-gold">wins</span>
                    <span className="ml-3 text-2xl text-ink-soft sm:text-3xl">
                      {Math.round((winner.votes / total) * 100)}%
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <Lock className="size-10 shrink-0 text-gold-bright" aria-hidden />
                  <p className="display text-3xl font-semibold sm:text-5xl">
                    Voting closed{total > 0 && leaders.length > 1 && !hidden ? ": it's a tie!" : ""}
                  </p>
                </>
              )}
            </div>
          )}

          <div className="mt-10">
            <ResultBars results={results} big hidden={hidden} />
          </div>
          {hidden && (
            <p className="mt-8 inline-flex items-center gap-2 text-lg font-semibold text-ink-faint">
              <EyeOff className="size-5" aria-hidden />
              Results are hidden. Press R to reveal.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function StageButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-surface hover:text-ink"
    >
      {children}
    </button>
  );
}
