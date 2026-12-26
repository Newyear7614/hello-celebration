"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BRAND, SUPPORTED_LOCALES } from "@/lib/constants/brand";
import { NAV_LINKS } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import { resumeAudio } from "@/lib/audio/celebration-sfx";
import { usePreferencesStore } from "@/stores/preferences-store";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { locale, setLocale, soundEnabled, toggleSound } = usePreferencesStore();

  async function onToggleSound() {
    const next = !soundEnabled;
    toggleSound();
    if (next) await resumeAudio();
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[color-mix(in_srgb,var(--color-deep)_72%,transparent)] backdrop-blur-xl">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.12em] text-white"
          onClick={() => setOpen(false)}
        >
          {BRAND.name}
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm transition",
                  active
                    ? "bg-white/10 text-white"
                    : "text-white/65 hover:bg-white/5 hover:text-white",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="locale-select">
            Language
          </label>
          <select
            id="locale-select"
            value={locale}
            onChange={(e) =>
              setLocale(e.target.value as (typeof SUPPORTED_LOCALES)[number]["code"])
            }
            className="hidden h-9 rounded-lg border border-white/10 bg-white/5 px-2 text-xs text-white/80 sm:block"
          >
            {SUPPORTED_LOCALES.map((l) => (
              <option key={l.code} value={l.code} className="bg-[var(--color-deep)]">
                {l.label}
              </option>
            ))}
          </select>

          <Button
            variant="ghost"
            size="sm"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Mute sound" : "Unmute sound"}
            onClick={() => void onToggleSound()}
            className="px-2"
          >
            {soundEnabled ? "Sound On" : "Sound Off"}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            Menu
          </Button>
        </div>
      </Container>

      <div
        id="mobile-nav"
        className={cn(
          "border-t border-white/5 bg-[var(--color-deep)] lg:hidden",
          open ? "block" : "hidden",
        )}
      >
        <Container className="flex flex-col gap-1 py-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                "rounded-lg px-3 py-3 text-sm",
                pathname === link.href
                  ? "bg-white/10 text-white"
                  : "text-white/70",
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="px-3 pt-2">
            <select
              value={locale}
              onChange={(e) =>
                setLocale(
                  e.target.value as (typeof SUPPORTED_LOCALES)[number]["code"],
                )
              }
              className="h-10 w-full rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-white"
            >
              {SUPPORTED_LOCALES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[var(--color-deep)]">
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </Container>
      </div>
    </header>
  );
}
