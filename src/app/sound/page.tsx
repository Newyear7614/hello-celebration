import type { Metadata } from "next";
import { SoundStudio } from "@/components/sound/sound-studio";

export const metadata: Metadata = {
  title: "Sound Settings",
  description: "Manage celebration sound and motion preferences.",
};

export default function SoundPage() {
  return <SoundStudio />;
}
