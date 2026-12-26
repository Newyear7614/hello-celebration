import { DateTime } from "luxon";
import { NEW_YEAR_LOCAL } from "@/lib/constants/brand";

export type CountdownParts = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isPast: boolean;
  isZero: boolean;
};

export type ZoneInfo = {
  zone: string;
  label: string;
  offsetLabel: string;
};

/** Detect browser IANA timezone; falls back to UTC. */
export function detectLocalZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Local midnight Jan 1, 2027 in the given IANA zone. */
export function getNewYearInstant(zone: string): DateTime {
  return DateTime.fromObject(
    {
      year: NEW_YEAR_LOCAL.year,
      month: NEW_YEAR_LOCAL.month,
      day: NEW_YEAR_LOCAL.day,
      hour: NEW_YEAR_LOCAL.hour,
      minute: NEW_YEAR_LOCAL.minute,
      second: NEW_YEAR_LOCAL.second,
      millisecond: 0,
    },
    { zone },
  );
}

/** Remaining time until local New Year 2027 in `zone`. Never negative parts. */
export function getCountdown(
  zone: string,
  now: DateTime = DateTime.fromMillis(0),
): CountdownParts {
  const target = getNewYearInstant(zone);
  const nowInZone = now.setZone(zone);
  const diffMs = target.toMillis() - nowInZone.toMillis();

  if (diffMs <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalMs: 0,
      isPast: true,
      isZero: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalMs: diffMs,
    isPast: false,
    isZero: false,
  };
}

export function formatZoneLabel(zone: string): ZoneInfo {
  const dt = DateTime.now().setZone(zone);
  const offset = dt.toFormat("ZZ");
  const city = zone.split("/").pop()?.replace(/_/g, " ") ?? zone;
  return {
    zone,
    label: city,
    offsetLabel: `UTC${offset}`,
  };
}

/** Whether local New Year 2027 has already passed in `zone`. */
export function isPostNewYear(zone: string, now = DateTime.now()): boolean {
  return getCountdown(zone, now).isPast;
}
