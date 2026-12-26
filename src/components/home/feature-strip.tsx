import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ROUTES } from "@/lib/constants/routes";

const FEATURES = [
  {
    href: ROUTES.countdown,
    title: "Grand Countdown",
    copy: "Watch the world approach midnight — in your timezone.",
  },
  {
    href: ROUTES.fireworks,
    title: "Fireworks Universe",
    copy: "Paint the sky with interactive celebration light.",
  },
  {
    href: ROUTES.wishStudio,
    title: "Wish Studio",
    copy: "Craft premium greetings in English and Hindi.",
  },
  {
    href: ROUTES.party,
    title: "Virtual Party",
    copy: "Gather in public lounges or private rooms.",
  },
  {
    href: ROUTES.world,
    title: "World Celebration",
    copy: "Follow the 2027 midnight wave across curated cities.",
  },
  {
    href: ROUTES.memories,
    title: "Memory Lane",
    copy: "Curate private photos and videos from 2026.",
  },
  {
    href: ROUTES.resolutions,
    title: "Resolution Hub",
    copy: "Turn 2027 intentions into measurable progress.",
  },
  {
    href: ROUTES.personality,
    title: "Personality Card",
    copy: "Discover a playful New Year personality.",
  },
] as const;

/** Below-fold discovery — one purpose: choose a celebration path. */
export function FeatureStrip() {
  return (
    <section className="relative border-t border-white/5 py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Explore"
          title="Your celebration path"
          description="Pick where the night begins — countdown, fireworks, wishes, or a shared room."
        />
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group block transition hover:translate-y-[-2px]"
              >
                <h3 className="font-[family-name:var(--font-display)] text-lg tracking-wide text-white group-hover:text-[var(--color-neon)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">
                  {item.copy}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
