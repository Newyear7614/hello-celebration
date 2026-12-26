"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "gold";
type Size = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-[var(--color-electric)] to-[var(--color-neon)] text-white shadow-[0_0_24px_rgba(139,92,246,0.35)] hover:brightness-110",
  secondary:
    "bg-white/5 text-white border border-white/15 backdrop-blur-md hover:bg-white/10 hover:border-white/25",
  ghost: "bg-transparent text-white/80 hover:text-white hover:bg-white/5",
  gold: "bg-gradient-to-r from-[var(--color-gold)] to-[#F5B942] text-[var(--color-deep)] font-semibold hover:brightness-105",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-neon)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-deep)]",
          "disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
