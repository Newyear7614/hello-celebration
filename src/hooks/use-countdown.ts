"use client";

import { useEffect, useState } from "react";
import { DateTime } from "luxon";
import {
  detectLocalZone,
  getCountdown,
  type CountdownParts,
} from "@/lib/timezone/countdown";

const INITIAL_COUNTDOWN: CountdownParts & { zone: string } = {
  zone: "UTC",
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  totalMs: 0,
  isPast: true,
  isZero: true,
};

/** Live countdown for a zone (defaults to visitor local timezone). */
export function useCountdown(zone?: string) {
  const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN);

  useEffect(() => {
    function update() {
      const resolved = zone ?? detectLocalZone();
      setCountdown({ zone: resolved, ...getCountdown(resolved, DateTime.now()) });
    }

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [zone]);

  return countdown;
}
