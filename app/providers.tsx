"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { THEME_EVENT, THEME_KEY } from "@/components/theme-toggle";

export function Providers({ children }: { children: React.ReactNode }) {
  // Backup for the theme script in <head>: if an extension stopped it, apply the saved theme now.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if ((saved === "light" || saved === "dark") && document.documentElement.dataset.theme !== saved) {
        document.documentElement.dataset.theme = saved;
        window.dispatchEvent(new Event(THEME_EVENT));
      }
    } catch {
      // Storage can be blocked in private browsing; the device setting is used instead.
    }
  }, []);

  return (
    // reducedMotion="user": animations calm down for people who ask their device for less motion.
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          classNames: {
            toast:
              "!rounded-2xl !border !border-line !bg-surface !text-ink !shadow-[var(--shadow-lg)] !font-sans !text-[15px]",
            description: "!text-ink-soft",
            success: "[&_[data-icon]]:!text-leaf",
            error: "[&_[data-icon]]:!text-alarm",
          },
        }}
      />
    </MotionConfig>
  );
}
