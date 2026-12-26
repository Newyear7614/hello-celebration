import type { Metadata } from "next";
import { GreetingStudio } from "@/components/greetings/greeting-studio";

export const metadata: Metadata = {
  title: "Wish Studio",
  description: "Create and share premium New Year greeting cards.",
};

export default function WishStudioPage() {
  return <GreetingStudio />;
}
