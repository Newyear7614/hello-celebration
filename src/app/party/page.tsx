import type { Metadata } from "next";
import { PartyLounge } from "@/components/party/party-lounge";

export const metadata: Metadata = {
  title: "Virtual Party",
  description: "Join public or private New Year celebration rooms.",
};

export default function PartyPage() {
  return <PartyLounge />;
}
