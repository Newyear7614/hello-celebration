"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { FireworksCanvas } from "@/components/fireworks/fireworks-canvas";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useCelebrationStore } from "@/stores/celebration-store";
import { usePreferencesStore } from "@/stores/preferences-store";

type MidnightSequenceProps = {
  onCreateGreeting?: () => void;
};

export function MidnightSequence({ onCreateGreeting }: MidnightSequenceProps) {
  const reduced = useReducedMotion();
  const active = useCelebrationStore((s) => s.celebrationActive);
  const token = useCelebrationStore((s) => s.celebrationReplayToken);
  const endCelebration = useCelebrationStore((s) => s.endCelebration);
  const replayCelebration = useCelebrationStore((s) => s.replayCelebration);
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!active) return;

    if (reduced) {
      const t = window.setTimeout(() => setPhase(2), 0);
      return () => window.clearTimeout(t);
    }

    const t0 = window.setTimeout(() => setPhase(0), 0);
    const t1 = window.setTimeout(() => setPhase(1), 600);
    const t2 = window.setTimeout(() => setPhase(2), 1800);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [active, token, reduced]);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[var(--color-deep)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Happy New Year 2027 celebration"
        >
          <div className="absolute inset-0">
            <FireworksCanvas
              autoLaunch
              continuous
              interactive={false}
              color="multi"
              intensity={reduced ? 0.6 : 1.2}
            />
          </div>

          <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center">
            <AnimatePresence mode="wait">
              {phase >= 1 ? (
                <motion.h2
                  key="year"
                  initial={reduced ? false : { scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-[family-name:var(--font-display)] text-[clamp(4rem,18vw,9rem)] font-extrabold tracking-[0.08em] text-white text-glow-gold"
                >
                  2027
                </motion.h2>
              ) : null}
            </AnimatePresence>

            {phase >= 2 ? (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 space-y-3"
              >
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[0.14em] text-white sm:text-4xl">
                  HAPPY NEW YEAR 2027!
                </p>
                <p className="mx-auto max-w-md text-sm text-white/70 sm:text-base">
                  May this year bring happiness, success and endless
                  opportunities.
                </p>
                {!soundEnabled ? (
                  <p className="text-xs text-white/40">
                    Sound is off — enable it from the header when you want
                    audio.
                  </p>
                ) : null}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
                  <Button onClick={() => onCreateGreeting?.()}>
                    Create greeting
                  </Button>
                  <Button variant="secondary" onClick={() => replayCelebration()}>
                    Replay
                  </Button>
                  <Button variant="ghost" onClick={() => endCelebration()}>
                    Close
                  </Button>
                </div>
              </motion.div>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
