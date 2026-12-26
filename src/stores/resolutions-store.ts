"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import { z } from "zod";
import type { GoalCategory, GoalStatus } from "@/types";

export const GOAL_CATEGORIES = [
  "education",
  "career",
  "business",
  "fitness",
  "personal",
  "financial",
  "travel",
  "other",
] as const satisfies readonly GoalCategory[];

export const GOAL_STATUSES = [
  "active",
  "completed",
  "paused",
  "archived",
] as const satisfies readonly GoalStatus[];

export const resolutionSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  category: z.enum(GOAL_CATEGORIES),
  status: z.enum(GOAL_STATUSES),
  progress: z.number().int().min(0).max(100),
  notes: z.string().max(2000),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Resolution = z.infer<typeof resolutionSchema>;

const createInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  category: z.enum(GOAL_CATEGORIES),
  notes: z.string().max(2000).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  status: z.enum(GOAL_STATUSES).optional(),
});

export type CreateResolutionInput = z.infer<typeof createInputSchema>;

const updateInputSchema = createInputSchema.partial().extend({
  id: z.string().min(1),
});

export type UpdateResolutionInput = z.infer<typeof updateInputSchema>;

type ResolutionsState = {
  resolutions: Resolution[];
  addResolution: (input: CreateResolutionInput) => Resolution;
  updateResolution: (input: UpdateResolutionInput) => Resolution | null;
  deleteResolution: (id: string) => void;
  setProgress: (id: string, progress: number) => Resolution | null;
  setStatus: (id: string, status: GoalStatus) => Resolution | null;
};

function nowIso() {
  return new Date().toISOString();
}

export const useResolutionsStore = create<ResolutionsState>()(
  persist(
    (set, get) => ({
      resolutions: [],
      addResolution: (input) => {
        const parsed = createInputSchema.parse(input);
        const stamp = nowIso();
        const resolution: Resolution = resolutionSchema.parse({
          id: nanoid(),
          title: parsed.title,
          category: parsed.category,
          status: parsed.status ?? "active",
          progress: parsed.progress ?? 0,
          notes: parsed.notes ?? "",
          createdAt: stamp,
          updatedAt: stamp,
        });
        set({ resolutions: [resolution, ...get().resolutions] });
        return resolution;
      },
      updateResolution: (input) => {
        const parsed = updateInputSchema.parse(input);
        const current = get().resolutions.find((r) => r.id === parsed.id);
        if (!current) return null;
        const next = resolutionSchema.parse({
          ...current,
          ...parsed,
          title: parsed.title ?? current.title,
          category: parsed.category ?? current.category,
          status: parsed.status ?? current.status,
          progress: parsed.progress ?? current.progress,
          notes: parsed.notes ?? current.notes,
          updatedAt: nowIso(),
        });
        set({
          resolutions: get().resolutions.map((r) =>
            r.id === next.id ? next : r,
          ),
        });
        return next;
      },
      deleteResolution: (id) => {
        set({ resolutions: get().resolutions.filter((r) => r.id !== id) });
      },
      setProgress: (id, progress) => {
        const clamped = Math.min(100, Math.max(0, Math.round(progress)));
        return get().updateResolution({
          id,
          progress: clamped,
          status: clamped >= 100 ? "completed" : undefined,
        });
      },
      setStatus: (id, status) => get().updateResolution({ id, status }),
    }),
    { name: "hello2027-resolutions" },
  ),
);
