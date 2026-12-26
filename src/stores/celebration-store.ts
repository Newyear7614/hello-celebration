"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { detectLocalZone } from "@/lib/timezone/countdown";

type CelebrationState = {
  selectedZone: string;
  celebrationActive: boolean;
  celebrationReplayToken: number;
  setSelectedZone: (zone: string) => void;
  startCelebration: () => void;
  endCelebration: () => void;
  replayCelebration: () => void;
  ensureZone: () => void;
};

export const useCelebrationStore = create<CelebrationState>()(
  persist(
    (set, get) => ({
      selectedZone: "UTC",
      celebrationActive: false,
      celebrationReplayToken: 0,
      setSelectedZone: (selectedZone) => set({ selectedZone }),
      startCelebration: () => set({ celebrationActive: true }),
      endCelebration: () => set({ celebrationActive: false }),
      replayCelebration: () =>
        set({
          celebrationActive: true,
          celebrationReplayToken: get().celebrationReplayToken + 1,
        }),
      ensureZone: () => {
        if (get().selectedZone === "UTC") {
          set({ selectedZone: detectLocalZone() });
        }
      },
    }),
    {
      name: "hello2027-celebration",
      partialize: (s) => ({ selectedZone: s.selectedZone }),
    },
  ),
);
