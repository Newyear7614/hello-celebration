"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/constants/brand";
import { usePreferencesHydrated } from "@/hooks/use-store-hydrated";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { usePreferencesStore } from "@/stores/preferences-store";

export function WelcomeSequence() {
  const reduced = useReducedMotion();
  const hydrated = usePreferencesHydrated();
  const welcomeSeen = usePreferencesStore((s) => s.welcomeSeen);
  const skipWelcome = usePreferencesStore((s) => s.skipWelcome);
  const setWelcomeSeen = usePreferencesStore((s) => s.setWelcomeSeen);
  const setSkipWelcome = usePreferencesStore((s) => s.setSkipWelcome);

  const visible =
    hydrated && !welcomeSeen && !skipWelcome && !reduced;

  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!visible) return;

    if (step >= 3) {
      const t = window.setTimeout(() => {
        setWelcomeSeen(true);
      }, 900);
      return () => window.clearTimeout(t);
    }

    const t = window.setTimeout(() => setStep((s) => s + 1), 1400);
    return () => window.clearTimeout(t);
  }, [visible, step, setWelcomeSeen]);

  function skip() {
    setSkipWelcome(true);
    setWelcomeSeen(true);
  }

  const lines = [BRAND.subtitle, BRAND.name, BRAND.tagline];

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[var(--color-deep)]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to HELLO 2027"
        >
          <div className="pointer-events-none absolute inset-0 starfield opacity-60" />
          <div className="relative z-10 flex max-w-xl flex-col items-center px-6 text-center">
            <AnimatePresence mode="wait">
              <motion.p
                key={step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5 }}
                className={
                  step === 1
                    ? "font-[family-name:var(--font-display)] text-4xl font-bold tracking-[0.12em] text-white text-glow sm:text-6xl"
                    : "font-[family-name:var(--font-display)] text-sm uppercase tracking-[0.32em] text-[var(--color-neon)] sm:text-base"
                }
              >
                {lines[Math.min(step, lines.length - 1)]}
              </motion.p>
            </AnimatePresence>

            <Button
              variant="ghost"
              size="sm"
              className="pointer-events-auto mt-16 text-white/55"
              onClick={skip}
            >
              Skip
            </Button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
