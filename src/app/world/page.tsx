import type { Metadata } from "next";
import { WorldClient } from "@/components/world/world-client";

export const metadata: Metadata = {
  title: "World Celebration",
  description: "Interactive worldwide New Year celebration map and city countdowns.",
};

export default function WorldPage() {
  return <WorldClient />;
}
