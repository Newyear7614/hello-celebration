"use client";

import { CELEBRATION_CITIES, INDIA_ZONE } from "@/lib/timezone/cities";
import { detectLocalZone, formatZoneLabel } from "@/lib/timezone/countdown";
import { cn } from "@/lib/utils/cn";

type TimezonePickerProps = {
  value: string;
  onChange: (zone: string) => void;
  className?: string;
};

const UNIQUE_ZONES = Array.from(
  new Map(
    [
      { id: "local", name: "Your local time", zone: "local" },
      { id: "ist", name: "India (IST)", zone: INDIA_ZONE },
      ...CELEBRATION_CITIES.map((c) => ({
        id: c.id,
        name: `${c.name}, ${c.country}`,
        zone: c.zone,
      })),
    ].map((item) => [item.zone === "local" ? "local" : item.zone, item]),
  ).values(),
);

export function TimezonePicker({
  value,
  onChange,
  className,
}: TimezonePickerProps) {
  const local = detectLocalZone();
  const info = formatZoneLabel(value);

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center", className)}>
      <label
        htmlFor="timezone-select"
        className="text-xs uppercase tracking-[0.2em] text-white/45"
      >
        Timezone
      </label>
      <select
        id="timezone-select"
        value={value === local ? "local" : value}
        onChange={(e) => {
          const next = e.target.value;
          onChange(next === "local" ? detectLocalZone() : next);
        }}
        className="h-11 min-w-[16rem] rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white backdrop-blur-md"
      >
        {UNIQUE_ZONES.map((z) => (
          <option
            key={z.id}
            value={z.zone}
            className="bg-[var(--color-deep)] text-white"
          >
            {z.zone === "local"
              ? `Your local time (${local})`
              : z.name}
          </option>
        ))}
      </select>
      <span className="text-xs text-white/40">{info.offsetLabel}</span>
    </div>
  );
}
