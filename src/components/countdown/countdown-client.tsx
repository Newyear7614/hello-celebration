"use client";

import dynamic from "next/dynamic";

const CountdownPanel = dynamic(
  () => import("@/components/countdown/countdown-panel").then((mod) => mod.CountdownPanel),
  { ssr: false },
);

export function CountdownClient() {
  return <CountdownPanel />;
}
