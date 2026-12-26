"use client";

import dynamic from "next/dynamic";

const WorldCelebration = dynamic(
  () => import("@/components/world/world-celebration").then((mod) => mod.WorldCelebration),
  { ssr: false },
);

export function WorldClient() {
  return <WorldCelebration />;
}
