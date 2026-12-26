import { FeatureStrip } from "@/components/home/feature-strip";
import { HeroSection } from "@/components/home/hero-section";
import { WelcomeSequence } from "@/components/home/welcome-sequence";

export default function HomePage() {
  return (
    <>
      <WelcomeSequence />
      <HeroSection />
      <FeatureStrip />
    </>
  );
}
