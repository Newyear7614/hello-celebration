"use client";

import { useEffect, useState } from "react";
import { DateTime } from "luxon";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { CELEBRATION_CITIES } from "@/lib/timezone/cities";
import {
  formatCountdownCompact,
  getWorldProgressSnapshot,
  getCitiesByNewYearArrival,
} from "@/lib/timezone/world-progress";

export function WorldCelebration() {
  const [now, setNow] = useState(0);
  const [selectedId, setSelectedId] = useState("delhi");

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, []);

  if (now === 0) {
    return (
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="World Celebration"
            title="2027 Arrives Around the World"
            description="Loading accurate local times for each city…"
          />
        </Container>
      </section>
    );
  }

  const snapshotNow = DateTime.fromMillis(now || 1) as DateTime<true>;
  const snapshot = getWorldProgressSnapshot(snapshotNow);
  const selected = getCitiesByNewYearArrival(snapshotNow).find((city) => city.id === selectedId)
    ?? snapshot.cities[0];

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="World Celebration"
          title="2027 Arrives Around the World"
          description="Choose a city to see its real IANA timezone countdown. No location is marked as celebrating until its local calendar reaches January 1."
        />

        <div className="glass mb-8 rounded-2xl p-5">
          <div className="mb-3 flex items-end justify-between gap-4">
            <p className="text-sm text-white/60">Global arrival progress</p>
            <p className="font-[family-name:var(--font-display)] text-2xl text-gold">
              {snapshot.progressPercent}%
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-electric to-neon transition-[width]"
              style={{ width: `${snapshot.progressPercent}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-white/45">
            {snapshot.celebratingCount} of {snapshot.totalCount} curated cities have reached 2027.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="glass max-h-[520px] overflow-y-auto rounded-2xl p-3">
            {snapshot.cities.map((city) => (
              <button
                key={city.id}
                type="button"
                onClick={() => setSelectedId(city.id)}
                className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition ${
                  city.id === selectedId ? "bg-white/12 text-white" : "text-white/60 hover:bg-white/5"
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold">{city.name}</span>
                  <span className="block text-xs opacity-60">{city.country}</span>
                </span>
                <span className="text-xs">{city.isCelebrating ? "2027" : formatCountdownCompact(city.countdown)}</span>
              </button>
            ))}
          </div>

          {selected && (
            <div className="glass relative min-h-[360px] overflow-hidden rounded-3xl p-6 sm:p-8">
              <div className="absolute inset-0 starfield opacity-25" />
              <div className="relative z-10">
                <p className="text-xs uppercase tracking-[0.24em] text-neon">{selected.country}</p>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-white sm:text-6xl">
                  {selected.name}
                </h2>
                <p className="mt-3 text-white/55">{selected.zone}</p>
                <p className="mt-10 font-[family-name:var(--font-display)] text-3xl text-gold">
                  {selected.isCelebrating ? "HAPPY 2027!" : formatCountdownCompact(selected.countdown)}
                </p>
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-white/10 p-4">
                    <p className="text-xs text-white/45">Local clock</p>
                    <p className="mt-1 text-lg">{selected.localClock}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 p-4">
                    <p className="text-xs text-white/45">Local date</p>
                    <p className="mt-1 text-sm">{selected.localDateLabel}</p>
                  </div>
                  <div className="rounded-xl border border-white/10 p-4">
                    <p className="text-xs text-white/45">Next arrival</p>
                    <p className="mt-1 text-sm">
                      {snapshot.nextCity ? `${snapshot.nextCity.name}` : "All reached"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="mt-5 text-xs text-white/35">
          City coverage: {CELEBRATION_CITIES.length} curated destinations.
        </p>
      </Container>
    </section>
  );
}
