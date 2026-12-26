export type FireworkColor = "gold" | "purple" | "blue" | "multi";

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  trail: boolean;
};

export type Rocket = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: FireworkColor;
  exploded: boolean;
};

const PALETTES: Record<FireworkColor, string[]> = {
  gold: ["#FFD166", "#F5B942", "#FFE8A3", "#FFFFFF"],
  purple: ["#8B5CF6", "#A78BFA", "#C4B5FD", "#E9D5FF"],
  blue: ["#38BDF8", "#7DD3FC", "#BAE6FD", "#FFFFFF"],
  multi: ["#FFD166", "#8B5CF6", "#38BDF8", "#F472B6", "#34D399", "#FFFFFF"],
};

export function pickColor(style: FireworkColor): string {
  const list = PALETTES[style];
  return list[Math.floor(Math.random() * list.length)]!;
}

export function createRocket(
  width: number,
  height: number,
  color: FireworkColor,
  x?: number,
): Rocket {
  const startX = x ?? width * (0.15 + Math.random() * 0.7);
  return {
    x: startX,
    y: height + 10,
    vx: (Math.random() - 0.5) * 1.2,
    vy: -(6.5 + Math.random() * 3.5),
    targetY: height * (0.18 + Math.random() * 0.28),
    color,
    exploded: false,
  };
}

export function explode(
  rocket: Rocket,
  particleBudget: number,
): Particle[] {
  const count = Math.max(18, Math.floor(particleBudget));
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
    const speed = 1.5 + Math.random() * 3.8;
    particles.push({
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      maxLife: 0.7 + Math.random() * 0.8,
      size: 1.2 + Math.random() * 2.2,
      color: pickColor(rocket.color),
      trail: Math.random() > 0.55,
    });
  }
  return particles;
}

export function stepRocket(rocket: Rocket, dt: number): void {
  rocket.x += rocket.vx * dt * 60;
  rocket.y += rocket.vy * dt * 60;
  rocket.vy += 0.04 * dt * 60;
  if (rocket.y <= rocket.targetY || rocket.vy >= 0) {
    rocket.exploded = true;
  }
}

export function stepParticle(p: Particle, dt: number): void {
  p.x += p.vx * dt * 60;
  p.y += p.vy * dt * 60;
  p.vy += 0.035 * dt * 60;
  p.vx *= 0.992;
  p.life -= dt / p.maxLife;
}

export function deviceParticleBudget(
  width: number,
  performanceMode: boolean,
): number {
  if (performanceMode || width < 640) return 36;
  if (width < 1024) return 52;
  return 72;
}
