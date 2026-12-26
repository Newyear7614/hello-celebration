"use client";

import type { ReactNode } from "react";

/** Client-side providers shell. Auth/session providers land in Phase 8. */
export function AppProviders({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
