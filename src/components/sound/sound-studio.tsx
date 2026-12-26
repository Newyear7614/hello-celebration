"use client";

import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { resumeAudio } from "@/lib/audio/celebration-sfx";
import { usePreferencesStore } from "@/stores/preferences-store";

export function SoundStudio() {
  const soundEnabled = usePreferencesStore((state) => state.soundEnabled);
  const volume = usePreferencesStore((state) => state.volume);
  const performanceMode = usePreferencesStore((state) => state.performanceMode);
  const setSoundEnabled = usePreferencesStore((state) => state.setSoundEnabled);
  const setVolume = usePreferencesStore((state) => state.setVolume);
  const setPerformanceMode = usePreferencesStore((state) => state.setPerformanceMode);

  async function enable() {
    setSoundEnabled(true);
    await resumeAudio();
  }

  return (
    <section className="py-16 sm:py-24">
      <Container narrow>
        <SectionHeading eyebrow="Sound Studio" title="Celebration Controls" description="Browser audio starts only after your interaction. Preferences are saved on this device." />
        <div className="glass grid gap-6 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold">Celebration sound</p>
              <p className="mt-1 text-xs text-white/45">{soundEnabled ? "Enabled" : "Muted"}</p>
            </div>
            <Button size="sm" variant={soundEnabled ? "secondary" : "primary"} onClick={() => soundEnabled ? setSoundEnabled(false) : void enable()}>
              {soundEnabled ? "Mute" : "Enable"}
            </Button>
          </div>
          <label className="text-sm text-white/65">Volume
            <input type="range" min="0" max="100" value={Math.round(volume * 100)} onChange={(event) => setVolume(Number(event.target.value) / 100)} className="mt-3 block w-full accent-[#8b5cf6]" />
          </label>
          <label className="flex items-center justify-between gap-4 text-sm">
            <span>
              <span className="block font-semibold">Performance mode</span>
              <span className="mt-1 block text-xs text-white/45">Reduce particles and visual load</span>
            </span>
            <input type="checkbox" checked={performanceMode} onChange={(event) => setPerformanceMode(event.target.checked)} className="h-5 w-5 accent-[#8b5cf6]" />
          </label>
        </div>
      </Container>
    </section>
  );
}
