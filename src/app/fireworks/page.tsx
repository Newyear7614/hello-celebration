import type { Metadata } from "next";
import { FireworksPlayground } from "@/components/fireworks/fireworks-playground";

export const metadata: Metadata = {
  title: "Fireworks Universe",
  description:
    "Interactive fireworks playground with gold, purple, blue, and multicolor themes.",
};

export default function FireworksPage() {
  return <FireworksPlayground />;
}
