"use client";

import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils/cn";

type DigitBlockProps = {
  value: number;
  label: string;
  className?: string;
};

export function DigitBlock({ value, label, className }: DigitBlockProps) {
  const reduced = useReducedMotion();
  const display = String(value).padStart(2, "0");

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="glass relative overflow-hidden rounded-2xl px-3 py-4 sm:px-5 sm:py-6">
        <motion.span
          key={display}
          initial={reduced ? false : { y: 12, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="block font-[family-name:var(--font-display)] text-4xl font-bold tracking-wider text-white sm:text-6xl md:text-7xl"
        >
          {display}
        </motion.span>
      </div>
      <span className="text-[0.65rem] uppercase tracking-[0.28em] text-white/45">
        {label}
      </span>
    </div>
  );
}
