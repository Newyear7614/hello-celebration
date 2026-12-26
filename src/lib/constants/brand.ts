/** HELLO 2027 brand tokens and celebration target. */
export const BRAND = {
  name: "HELLO 2027",
  fullName: "HELLO 2027 – THE CELEBRATION UNIVERSE",
  tagline: "A New Year. A New Beginning.",
  subtitle: "THE CELEBRATION UNIVERSE",
} as const;

/** Midnight of January 1, 2027 in UTC (reference epoch). */
export const NEW_YEAR_2027_UTC = new Date("2027-01-01T00:00:00.000Z");

/** Local New Year is always Jan 1 00:00:00 in the visitor's timezone. */
export const NEW_YEAR_LOCAL = {
  year: 2027,
  month: 1, // January
  day: 1,
  hour: 0,
  minute: 0,
  second: 0,
} as const;

export const COLORS = {
  deepSpace: "#080817",
  midnightPurple: "#21133F",
  electricPurple: "#8B5CF6",
  neonBlue: "#38BDF8",
  celebrationGold: "#FFD166",
  white: "#FFFFFF",
} as const;

export const SUPPORTED_LOCALES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
] as const;

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]["code"];
