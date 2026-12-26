import type { Metadata } from "next";
import { ResolutionHub } from "@/components/resolutions/resolution-hub";

export const metadata: Metadata = {
  title: "Resolution Hub",
  description: "Set and track personal 2027 goals.",
};

export default function ResolutionsPage() {
  return <ResolutionHub />;
}
