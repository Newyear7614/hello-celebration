"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import { z } from "zod";

export const capsuleLetterSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(8000),
  unlockDate: z.string().datetime(),
  locked: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type CapsuleLetter = z.infer<typeof capsuleLetterSchema>;

const createInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(8000),
  unlockDate: z.string().datetime(),
});

export type CreateCapsuleInput = z.infer<typeof createInputSchema>;

const updateInputSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(120).optional(),
  message: z.string().trim().min(1).max(8000).optional(),
  unlockDate: z.string().datetime().optional(),
});

export type UpdateCapsuleInput = z.infer<typeof updateInputSchema>;

type CapsuleState = {
  letters: CapsuleLetter[];
  addLetter: (input: CreateCapsuleInput) => CapsuleLetter;
  updateLetter: (input: UpdateCapsuleInput) => CapsuleLetter | null;
  deleteLetter: (id: string) => void;
  lockLetter: (id: string) => CapsuleLetter | null;
  /** Client-side unlock check for guests. Server validation arrives with auth. */
  isUnlocked: (letter: CapsuleLetter, now?: number) => boolean;
};

function nowIso() {
  return new Date().toISOString();
}

function assertFutureUnlock(unlockDate: string) {
  const unlockMs = Date.parse(unlockDate);
  if (Number.isNaN(unlockMs) || unlockMs <= Date.now()) {
    throw new Error("Unlock date must be in the future.");
  }
}

export const useCapsuleStore = create<CapsuleState>()(
  persist(
    (set, get) => ({
      letters: [],
      addLetter: (input) => {
        const parsed = createInputSchema.parse(input);
        assertFutureUnlock(parsed.unlockDate);
        const stamp = nowIso();
        const letter = capsuleLetterSchema.parse({
          id: nanoid(),
          title: parsed.title,
          message: parsed.message,
          unlockDate: parsed.unlockDate,
          locked: false,
          createdAt: stamp,
          updatedAt: stamp,
        });
        set({ letters: [letter, ...get().letters] });
        return letter;
      },
      updateLetter: (input) => {
        const parsed = updateInputSchema.parse(input);
        const current = get().letters.find((l) => l.id === parsed.id);
        if (!current) return null;
        if (current.locked) {
          throw new Error("Locked letters cannot be edited.");
        }
        const unlockDate = parsed.unlockDate ?? current.unlockDate;
        assertFutureUnlock(unlockDate);
        const next = capsuleLetterSchema.parse({
          ...current,
          title: parsed.title ?? current.title,
          message: parsed.message ?? current.message,
          unlockDate,
          updatedAt: nowIso(),
        });
        set({
          letters: get().letters.map((l) => (l.id === next.id ? next : l)),
        });
        return next;
      },
      deleteLetter: (id) => {
        set({ letters: get().letters.filter((l) => l.id !== id) });
      },
      lockLetter: (id) => {
        const current = get().letters.find((l) => l.id === id);
        if (!current) return null;
        if (current.locked) return current;
        assertFutureUnlock(current.unlockDate);
        const next = capsuleLetterSchema.parse({
          ...current,
          locked: true,
          updatedAt: nowIso(),
        });
        set({
          letters: get().letters.map((l) => (l.id === next.id ? next : l)),
        });
        return next;
      },
      isUnlocked: (letter, now = Date.now()) => {
        if (!letter.locked) return false;
        return now >= Date.parse(letter.unlockDate);
      },
    }),
    { name: "hello2027-time-capsule" },
  ),
);
