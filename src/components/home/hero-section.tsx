"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GalaxyBackdrop } from "@/components/3d/galaxy-backdrop";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { BRAND } from "@/lib/constants/brand";
import { ROUTES } from "@/lib/constants/routes";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function HeroSection() {
  const reduced = useReducedMotion();

  return (
    <section className="relative flex min-h-[calc(100dvh-4rem)] items-end overflow-hidden pb-16 pt-10 sm:items-center sm:pb-24 sm:pt-0">
      <GalaxyBackdrop />

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-deep)] via-[var(--color-deep)]/55 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--color-deep)]/80 via-transparent to-[var(--color-deep)]/35"
        aria-hidden
      />

      <Container className="relative z-10">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="mb-4 font-[family-name:var(--font-display)] text-[0.7rem] uppercase tracking-[0.38em] text-[var(--color-neon)] sm:text-xs">
            {BRAND.subtitle}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.75rem,10vw,6.5rem)] font-extrabold leading-[0.95] tracking-[0.06em] text-white text-glow">
            {BRAND.name}
          </h1>
          <p className="mt-5 max-w-md text-base text-white/70 sm:text-lg">
            {BRAND.tagline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={ROUTES.countdown}>
              <Button size="lg">Enter Celebration</Button>
            </Link>
            <Link href={ROUTES.world}>
              <Button size="lg" variant="secondary">
                World Tour
              </Button>
            </Link>
          </div>
        </motion.div>

        <motion.div
          className="mt-14 flex flex-col items-start gap-2 text-white/40 sm:mt-20"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <span className="text-[0.65rem] uppercase tracking-[0.3em]">
            Scroll to explore
          </span>
          <span
            className="block h-10 w-px origin-top bg-gradient-to-b from-white/50 to-transparent animate-float"
            aria-hidden
          />
        </motion.div>
      </Container>
    </section>
  );
}
