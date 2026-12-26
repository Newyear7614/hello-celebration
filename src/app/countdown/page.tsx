import type { Metadata } from "next";
import { CountdownClient } from "@/components/countdown/countdown-client";

export const metadata: Metadata = {
  title: "Countdown",
  description:
    "Real-time timezone-aware countdown to January 1, 2027 midnight.",
};

export default function CountdownPage() {
  return <CountdownClient />;
}
