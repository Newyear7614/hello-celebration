"use client";

import { useSyncExternalStore } from "react";

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function subscribe() {
  return () => undefined;
}

function getServerSnapshot() {
  return false;
}

/** True when the browser supports WebGL (client-only). */
export function useWebGL(): boolean {
  return useSyncExternalStore(subscribe, detectWebGL, getServerSnapshot);
}
