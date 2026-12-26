import type { Metadata } from "next";
import { PersonalityQuiz } from "@/components/personality/personality-quiz";

export const metadata: Metadata = {
  title: "2027 Personality Card",
  description: "A playful New Year personality quiz.",
};

export default function PersonalityPage() {
  return <PersonalityQuiz />;
}
