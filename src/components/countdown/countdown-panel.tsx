"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { DigitBlock } from "@/components/countdown/digit-block";
import { TimezonePicker } from "@/components/countdown/timezone-picker";
import { MidnightSequence } from "@/components/celebration/midnight-sequence";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { useCountdown } from "@/hooks/use-countdown";
import { usePreferencesHydrated } from "@/hooks/use-store-hydrated";
import { ROUTES } from "@/lib/constants/routes";
import { useCelebrationStore } from "@/stores/celebration-store";

export function CountdownPanel() {
  const router = useRouter();
  const hydrated = usePreferencesHydrated();
  const selectedZone = useCelebrationStore((s) => s.selectedZone);
  const setSelectedZone = useCelebrationStore((s) => s.setSelectedZone);
  const ensureZone = useCelebrationStore((s) => s.ensureZone);
  const startCelebration = useCelebrationStore((s) => s.startCelebration);
  const prevMs = useRef<number | null>(null);

  const countdown = useCountdown(hydrated ? selectedZone : undefined);

  useEffect(() => {
    ensureZone();
  }, [ensureZone]);

  useEffect(() => {
    if (!hydrated) return;
    const previous = prevMs.current;
    prevMs.current = countdown.totalMs;
    // Trigger only when crossing into midnight (not on later visits)
    if (previous != null && previous > 0 && countdown.totalMs === 0) {
      startCelebration();
    }
  }, [hydrated, countdown.totalMs, startCelebration]);

  const showPost = hydrated && countdown.isPast;

  return (
    <>
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 starfield opacity-50" />
        <Container className="relative z-10">
          <SectionHeading
            eyebrow="Grand Countdown"
            title={showPost ? "Welcome to 2027" : "Until local midnight"}
            description={
              showPost
                ? "New Year has arrived in this timezone. Replay the celebration anytime."
                : "Counting down to January 1, 2027, 00:00:00 in the selected timezone."
            }
          />

          <div className="mb-10 flex justify-center">
            <TimezonePicker
              value={selectedZone}
              onChange={(z) => {
                prevMs.current = null;
                setSelectedZone(z);
              }}
            />
          </div>

          {showPost ? (
            <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
              <p className="font-[family-name:var(--font-display)] text-5xl font-bold tracking-[0.12em] text-white text-glow-gold sm:text-7xl">
                2027
              </p>
              <p className="text-white/65">
                Happy New Year! The celebration universe is open.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={() => startCelebration()}>
                  Launch celebration
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => router.push(ROUTES.fireworks)}
                >
                  Fireworks playground
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-5">
              <DigitBlock value={countdown.days} label="Days" />
              <DigitBlock value={countdown.hours} label="Hours" />
              <DigitBlock value={countdown.minutes} label="Minutes" />
              <DigitBlock value={countdown.seconds} label="Seconds" />
            </div>
          )}

          <p className="mt-8 text-center text-xs text-white/35">
            Active zone: {countdown.zone}
          </p>
        </Container>
      </section>

      <MidnightSequence
        onCreateGreeting={() => router.push(ROUTES.wishStudio)}
      />
    </>
  );
}
