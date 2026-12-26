import type { Metadata } from "next";
import { TimeCapsuleStudio } from "@/components/capsule/time-capsule-studio";

export const metadata: Metadata = {
  title: "Time Capsule",
  description: "Write a private letter to your future self.",
};

export default function TimeCapsulePage() {
  return <TimeCapsuleStudio />;
}
