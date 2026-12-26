import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

type FeaturePlaceholderProps = {
  title: string;
  description: string;
  phase: string;
};

/** Honest under-construction shell — no fake interactive demos. */
export function FeaturePlaceholder({
  title,
  description,
  phase,
}: FeaturePlaceholderProps) {
  return (
    <section className="flex flex-1 items-center py-20">
      <Container narrow>
        <SectionHeading
          eyebrow={phase}
          title={title}
          description={description}
        />
        <div className="glass rounded-2xl p-6 text-center text-sm text-white/55">
          This module is scaffolded and will be implemented in the listed phase.
          No simulated data or non-functional controls are exposed here.
        </div>
      </Container>
    </section>
  );
}
