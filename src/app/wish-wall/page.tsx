import type { Metadata } from "next";
import { WishWall } from "@/components/wishes/wish-wall";

export const metadata: Metadata = {
  title: "Wish Wall",
  description: "Global moderated New Year wishes.",
};

export default function WishWallPage() {
  return <WishWall />;
}
