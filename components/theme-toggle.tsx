"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";

type Mode = "light" | "dark";

export const THEME_KEY = "dibo-theme";
export const THEME_EVENT = "dibo-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Light or dark right now: the visitor's choice, or the device setting until they choose. */
function readMode(): Mode {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    media.removeEventListener("change", onChange);
  };
}

function setMode(mode: Mode) {
  const root = document.documentElement;
  // Let colours ease across for a moment, then switch transitions back off.
  root.classList.add("theme-changing");
  window.setTimeout(() => root.classList.remove("theme-changing"), 320);
  root.dataset.theme = mode;
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Private browsing can block storage; the choice still applies to this visit.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/** One button: the icon shows what you'll switch to, and spins across when it changes. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, readMode, () => "light" as Mode);
  const next: Mode = mode === "dark" ? "light" : "dark";
  const Icon = next === "dark" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`inline-flex size-10 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-sunken hover:text-ink ${className}`}
    >
      <span className="relative inline-flex size-[18px] items-center justify-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={next}
            initial={{ rotate: -120, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 120, scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", damping: 16, stiffness: 260 }}
            className="absolute inline-flex"
          >
            <Icon className="size-[18px]" aria-hidden />
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
