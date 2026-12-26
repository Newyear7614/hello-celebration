"use client";

import dynamic from "next/dynamic";
import { useWebGL } from "@/hooks/use-webgl";

const GalaxyScene = dynamic(
  () =>
    import("@/components/3d/galaxy-scene").then((m) => m.GalaxyScene),
  {
    ssr: false,
    loading: () => <div className="absolute inset-0 starfield opacity-80" />,
  },
);

/** Full-bleed galaxy with CSS starfield fallback when WebGL is unavailable. */
export function GalaxyBackdrop() {
  const webgl = useWebGL();

  if (!webgl) {
    return (
      <div
        className="pointer-events-none absolute inset-0 starfield opacity-90"
        aria-hidden
      />
    );
  }

  return (
    <GalaxyScene className="pointer-events-none absolute inset-0 h-full w-full" />
  );
}
