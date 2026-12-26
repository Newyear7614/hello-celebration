"use client";

import { useSyncExternalStore } from "react";
import { usePreferencesStore } from "@/stores/preferences-store";

/** True after zustand persist rehydration on the client. */
export function usePreferencesHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) =>
      usePreferencesStore.persist.onFinishHydration(onStoreChange),
    () => usePreferencesStore.persist.hasHydrated(),
    () => false,
  );
}
