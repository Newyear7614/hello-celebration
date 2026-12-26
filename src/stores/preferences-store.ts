"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocaleCode } from "@/lib/constants/brand";

type PreferencesState = {
  locale: LocaleCode;
  soundEnabled: boolean;
  volume: number;
  welcomeSeen: boolean;
  skipWelcome: boolean;
  performanceMode: boolean;
  setLocale: (locale: LocaleCode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setVolume: (volume: number) => void;
  setWelcomeSeen: (seen: boolean) => void;
  setSkipWelcome: (skip: boolean) => void;
  setPerformanceMode: (enabled: boolean) => void;
  toggleSound: () => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      locale: "en",
      soundEnabled: false,
      volume: 0.6,
      welcomeSeen: false,
      skipWelcome: false,
      performanceMode: false,
      setLocale: (locale) => set({ locale }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
      setWelcomeSeen: (welcomeSeen) => set({ welcomeSeen }),
      setSkipWelcome: (skipWelcome) => set({ skipWelcome }),
      setPerformanceMode: (performanceMode) => set({ performanceMode }),
      toggleSound: () => set({ soundEnabled: !get().soundEnabled }),
    }),
    { name: "hello2027-preferences" },
  ),
);
