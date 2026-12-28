import Link from "next/link";
import { BRAND } from "@/lib/constants/brand";
import { NAV_LINKS, ROUTES } from "@/lib/constants/routes";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/5 bg-[var(--color-midnight)]/40">
      <Container className="flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[0.14em] text-white">
            {BRAND.name}
          </p>
          <p className="mt-2 max-w-sm text-sm text-white/55">{BRAND.tagline}</p>
        </div>
        <nav className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-white/60 sm:grid-cols-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-white transition"
            >
              {link.label}
            </Link>
          ))}
          <Link href={ROUTES.wishWall} className="hover:text-white transition">
            Wish Wall
          </Link>
          <Link href={ROUTES.fireworks} className="hover:text-white transition">
            Fireworks
          </Link>
          <Link href={ROUTES.timeCapsule} className="hover:text-white transition">
            Time Capsule
          </Link>
          <Link href={ROUTES.personality} className="hover:text-white transition">
            Personality Quiz
          </Link>
          <Link href={ROUTES.sound} className="hover:text-white transition">
            Sound Settings
          </Link>
        </nav>
      </Container>
      <div className="border-t border-white/5 py-4 text-center text-xs text-white/40">
        © 2026–2027 {BRAND.fullName}. Celebration experience.
        <br />
        Designed By Abhinav Yadav
      </div>
    </footer>
  );
}
