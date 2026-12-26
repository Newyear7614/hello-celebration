import type { Metadata } from "next";
import { MemoryLane } from "@/components/memories/memory-lane";

export const metadata: Metadata = {
  title: "Memory Lane",
  description: "Goodbye 2026 — private and shareable year memories.",
};

export default function MemoriesPage() {
  return <MemoryLane />;
}
