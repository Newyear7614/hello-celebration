/** Lightweight synthesized SFX — no external assets; respects mute. */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export async function resumeAudio(): Promise<void> {
  const audio = getCtx();
  if (audio?.state === "suspended") {
    await audio.resume();
  }
}

/** Soft firework crack — only call after a user gesture when enabling sound. */
export function playFireworkPop(volume = 0.35): void {
  const audio = getCtx();
  if (!audio || audio.state !== "running") return;

  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const filter = audio.createBiquadFilter();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(180 + Math.random() * 220, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.25);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1200, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.4), t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.3);
}
