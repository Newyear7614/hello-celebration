import { DateTime } from "luxon";
import {
  CELEBRATION_CITIES,
  type CelebrationCity,
} from "@/lib/timezone/cities";
import {
  getCountdown,
  getNewYearInstant,
  type CountdownParts,
} from "@/lib/timezone/countdown";
import { NEW_YEAR_LOCAL } from "@/lib/constants/brand";

export type CityProgress = CelebrationCity & {
  newYearInstant: DateTime;
  countdown: CountdownParts;
  /** True when local calendar date is Jan 1 of NEW_YEAR_LOCAL.year or later. */
  isCelebrating: boolean;
  localClock: string;
  localDateLabel: string;
};

export type WorldProgressSnapshot = {
  cities: CityProgress[];
  celebrating: CityProgress[];
  awaiting: CityProgress[];
  nextCity: CityProgress | null;
  /** 0–100 share of curated cities that have entered 2027 locally. */
  progressPercent: number;
  celebratingCount: number;
  totalCount: number;
};

/**
 * Local calendar has reached Jan 1 of the celebration year (or later).
 * Prefer calendar check over countdown alone so we never claim "celebrating"
 * from a stale or mismatched clock.
 */
export function isCityCelebrating(
  zone: string,
  now = DateTime.now(),
): boolean {
  const local = now.setZone(zone);
  if (!local.isValid) return false;
  const year = NEW_YEAR_LOCAL.year;
  if (local.year > year) return true;
  if (local.year < year) return false;
  return local.month > 1 || (local.month === 1 && local.day >= 1);
}

/** Cities ordered by when New Year 2027 arrives locally (earliest first). */
export function getCitiesByNewYearArrival(
  now = DateTime.now(),
): CityProgress[] {
  const mapped = CELEBRATION_CITIES.map((city) => {
    const newYearInstant = getNewYearInstant(city.zone);
    const countdown = getCountdown(city.zone, now);
    const local = now.setZone(city.zone);
    const celebrating = isCityCelebrating(city.zone, now);

    return {
      ...city,
      newYearInstant,
      countdown: celebrating
        ? { ...countdown, isPast: true, isZero: true, totalMs: 0 }
        : countdown,
      isCelebrating: celebrating,
      localClock: local.toFormat("HH:mm:ss"),
      localDateLabel: local.toFormat("ccc, dd LLL yyyy"),
    } satisfies CityProgress;
  });

  return mapped.sort((a, b) => {
    const byInstant =
      a.newYearInstant.toMillis() - b.newYearInstant.toMillis();
    if (byInstant !== 0) return byInstant;
    return a.name.localeCompare(b.name);
  });
}

export function getCelebratingCities(now = DateTime.now()): CityProgress[] {
  return getCitiesByNewYearArrival(now).filter((c) => c.isCelebrating);
}

/** Next city (by arrival order) that has not yet entered 2027 locally. */
export function getNextCityToEnter2027(
  now = DateTime.now(),
): CityProgress | null {
  const cities = getCitiesByNewYearArrival(now);
  return cities.find((c) => !c.isCelebrating) ?? null;
}

/**
 * Progress through the worldwide roll across curated cities.
 * Uses unique New Year instants so cities sharing a zone count once.
 */
export function getWorldwideProgressPercent(now = DateTime.now()): number {
  const cities = getCitiesByNewYearArrival(now);
  if (cities.length === 0) return 0;

  const uniqueZones = new Map<string, boolean>();
  for (const city of cities) {
    if (!uniqueZones.has(city.zone)) {
      uniqueZones.set(city.zone, city.isCelebrating);
    }
  }

  const total = uniqueZones.size;
  let done = 0;
  for (const celebrating of uniqueZones.values()) {
    if (celebrating) done += 1;
  }

  return Math.round((done / total) * 100);
}

export function getWorldProgressSnapshot(
  now = DateTime.now(),
): WorldProgressSnapshot {
  const cities = getCitiesByNewYearArrival(now);
  const celebrating = cities.filter((c) => c.isCelebrating);
  const awaiting = cities.filter((c) => !c.isCelebrating);
  const nextCity = awaiting[0] ?? null;
  const progressPercent = getWorldwideProgressPercent(now);

  return {
    cities,
    celebrating,
    awaiting,
    nextCity,
    progressPercent,
    celebratingCount: celebrating.length,
    totalCount: cities.length,
  };
}

export function formatCountdownCompact(parts: CountdownParts): string {
  if (parts.isPast || parts.isZero) return "Celebrating 2027";
  const pad = (n: number) => String(n).padStart(2, "0");
  if (parts.days > 0) {
    return `${parts.days}d ${pad(parts.hours)}h ${pad(parts.minutes)}m`;
  }
  return `${pad(parts.hours)}:${pad(parts.minutes)}:${pad(parts.seconds)}`;
}
