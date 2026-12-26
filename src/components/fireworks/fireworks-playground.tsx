"use client";

import { useCallback, useRef, useState } from "react";
import { FireworksCanvas } from "@/components/fireworks/fireworks-canvas";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { FireworkColor } from "@/lib/fireworks/engine";
import { cn } from "@/lib/utils/cn";
import { usePreferencesStore } from "@/stores/preferences-store";

const COLORS: { id: FireworkColor; label: string }[] = [
  { id: "multi", label: "Multicolor" },
  { id: "gold", label: "Gold" },
  { id: "purple", label: "Purple" },
  { id: "blue", label: "Blue" },
];

export function FireworksPlayground() {
  const [color, setColor] = useState<FireworkColor>("multi");
  const [continuous, setContinuous] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const shellRef = useRef<HTMLDivElement>(null);
  const performanceMode = usePreferencesStore((s) => s.performanceMode);
  const setPerformanceMode = usePreferencesStore((s) => s.setPerformanceMode);

  const toggleFullscreen = useCallback(async () => {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen();
      setFullscreen(true);
    } else {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  }, []);

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow="Fireworks Universe"
          title="Paint the night sky"
          description="Tap or click to launch. Continuous mode keeps the celebration going — particle counts adapt for mobile."
        />

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={color === c.id ? "primary" : "secondary"}
              onClick={() => setColor(c.id)}
            >
              {c.label}
            </Button>
          ))}
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={continuous ? "gold" : "secondary"}
            onClick={() => setContinuous((v) => !v)}
          >
            {continuous ? "Continuous on" : "Continuous off"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setBurstKey((k) => k + 1)}
          >
            Random burst
          </Button>
          <Button size="sm" variant="secondary" onClick={() => void toggleFullscreen()}>
            {fullscreen ? "Exit fullscreen" : "Fullscreen"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setPerformanceMode(!performanceMode)}
          >
            {performanceMode ? "Performance mode on" : "Performance mode"}
          </Button>
        </div>

        <div
          ref={shellRef}
          className={cn(
            "relative overflow-hidden rounded-2xl border border-white/10 bg-black/40",
            fullscreen ? "h-screen rounded-none" : "h-[min(70vh,560px)]",
          )}
        >
          <FireworksCanvas
            key={`${burstKey}-${color}-${continuous}`}
            color={color}
            continuous={continuous}
            autoLaunch={continuous || burstKey > 0}
            interactive
            className="absolute inset-0"
          />
          <p className="pointer-events-none absolute bottom-4 left-4 text-xs text-white/45">
            Click or tap anywhere to launch
          </p>
        </div>
      </Container>
    </section>
  );
}
