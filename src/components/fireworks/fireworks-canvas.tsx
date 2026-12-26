"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import {
  createRocket,
  deviceParticleBudget,
  explode,
  stepParticle,
  stepRocket,
  type FireworkColor,
  type Particle,
  type Rocket,
} from "@/lib/fireworks/engine";
import { playFireworkPop } from "@/lib/audio/celebration-sfx";
import { cn } from "@/lib/utils/cn";
import { usePreferencesStore } from "@/stores/preferences-store";

type FireworksCanvasProps = {
  className?: string;
  autoLaunch?: boolean;
  continuous?: boolean;
  color?: FireworkColor;
  interactive?: boolean;
  intensity?: number;
};

function useIsClient() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

export function FireworksCanvas({
  className,
  autoLaunch = false,
  continuous = false,
  color = "multi",
  interactive = true,
  intensity = 1,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rockets = useRef<Rocket[]>([]);
  const particles = useRef<Particle[]>([]);
  const raf = useRef<number>(0);
  const last = useRef<number>(0);
  const colorRef = useRef(color);
  const performanceMode = usePreferencesStore((s) => s.performanceMode);
  const soundEnabled = usePreferencesStore((s) => s.soundEnabled);
  const volume = usePreferencesStore((s) => s.volume);
  const mounted = useIsClient();
  const soundRef = useRef({ soundEnabled, volume });

  useEffect(() => {
    colorRef.current = color;
  }, [color]);

  useEffect(() => {
    soundRef.current = { soundEnabled, volume };
  }, [soundEnabled, volume]);

  const launch = useCallback(
    (x?: number, forcedColor?: FireworkColor) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      // Soft-cap concurrent rockets for weaker devices
      if (rockets.current.length > (performanceMode ? 3 : 8)) return;
      rockets.current.push(
        createRocket(
          canvas.width,
          canvas.height,
          forcedColor ?? colorRef.current,
          x,
        ),
      );
      if (soundRef.current.soundEnabled) {
        playFireworkPop(soundRef.current.volume);
      }
    },
    [performanceMode],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mounted) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth ?? window.innerWidth;
      const h = parent?.clientHeight ?? window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, performanceMode ? 1.25 : 1.75);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - (last.current || ts)) / 1000);
      last.current = ts;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const budget =
        deviceParticleBudget(w, performanceMode) * Math.max(0.5, intensity);

      for (const rocket of rockets.current) {
        if (!rocket.exploded) {
          stepRocket(rocket, dt);
          ctx.beginPath();
          ctx.fillStyle = "#fff";
          ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
          ctx.fill();
          if (rocket.exploded) {
            particles.current.push(...explode(rocket, budget));
          }
        }
      }
      rockets.current = rockets.current.filter((r) => !r.exploded);

      for (const p of particles.current) {
        stepParticle(p, dt);
        const alpha = Math.max(0, p.life);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.trail) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.beginPath();
          ctx.arc(p.x - p.vx * 2, p.y - p.vy * 2, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      particles.current = particles.current.filter((p) => p.life > 0);

      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", resize);
      rockets.current = [];
      particles.current = [];
    };
  }, [mounted, performanceMode, intensity]);

  useEffect(() => {
    if (!autoLaunch && !continuous) return;
    launch();
    if (!continuous) return;
    const id = window.setInterval(
      () => launch(),
      performanceMode ? 1400 : 900,
    );
    return () => window.clearInterval(id);
  }, [autoLaunch, continuous, launch, performanceMode]);

  function onPointer(e: PointerEvent<HTMLCanvasElement>) {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    launch(e.clientX - rect.left);
  }

  return (
    <canvas
      ref={canvasRef}
      className={cn("h-full w-full touch-none", className)}
      onPointerDown={onPointer}
      aria-label="Fireworks canvas"
    />
  );
}

export function launchRandomColor(): FireworkColor {
  const colors: FireworkColor[] = ["gold", "purple", "blue", "multi"];
  return colors[Math.floor(Math.random() * colors.length)]!;
}
