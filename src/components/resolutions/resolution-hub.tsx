"use client";

import { FormEvent, useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import {
  GOAL_CATEGORIES,
  useResolutionsStore,
} from "@/stores/resolutions-store";
import type { GoalCategory } from "@/types";

const labels: Record<GoalCategory, string> = {
  education: "Education",
  career: "Career",
  business: "Business",
  fitness: "Fitness",
  personal: "Personal development",
  financial: "Financial",
  travel: "Travel",
  other: "Other",
};

export function ResolutionHub() {
  const resolutions = useResolutionsStore((state) => state.resolutions);
  const addResolution = useResolutionsStore((state) => state.addResolution);
  const updateResolution = useResolutionsStore((state) => state.updateResolution);
  const deleteResolution = useResolutionsStore((state) => state.deleteResolution);
  const setProgress = useResolutionsStore((state) => state.setProgress);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("personal");
  const [notes, setNotes] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    addResolution({ title, category, notes });
    setTitle("");
    setNotes("");
  }

  const completed = resolutions.filter((goal) => goal.progress >= 100).length;
  const average = resolutions.length
    ? Math.round(resolutions.reduce((sum, goal) => sum + goal.progress, 0) / resolutions.length)
    : 0;

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Resolution Hub"
          title="Build Your 2027"
          description="Create and privately track goals on this device. Your guest data stays in local browser storage."
        />

        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          {[
            ["Goals", resolutions.length],
            ["Completed", completed],
            ["Average progress", `${average}%`],
          ].map(([label, value]) => (
            <div key={String(label)} className="glass rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-white/45">{label}</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{value}</p>
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="glass mb-8 grid gap-4 rounded-3xl p-5 sm:grid-cols-[1fr_220px]">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="My 2027 goal"
            className="h-11 rounded-xl border border-white/10 bg-white/5 px-4 outline-none focus:border-electric"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as GoalCategory)}
            className="h-11 rounded-xl border border-white/10 bg-[var(--color-deep)] px-3"
          >
            {GOAL_CATEGORIES.map((item) => (
              <option key={item} value={item}>{labels[item]}</option>
            ))}
          </select>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            maxLength={2000}
            placeholder="Why does this goal matter?"
            className="min-h-24 rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-electric sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <Button type="submit">Add goal</Button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {resolutions.map((goal) => (
            <article key={goal.id} className="glass rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-neon">{labels[goal.category]}</p>
                  <h2 className="mt-1 text-xl font-semibold">{goal.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => deleteResolution(goal.id)}
                  className="text-xs text-white/45 hover:text-white"
                >
                  Delete
                </button>
              </div>
              {goal.notes && <p className="mt-3 text-sm text-white/55">{goal.notes}</p>}
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-white/55">
                  <span>{goal.status}</span>
                  <span>{goal.progress}%</span>
                </div>
                <input
                  aria-label={`Progress for ${goal.title}`}
                  type="range"
                  min="0"
                  max="100"
                  value={goal.progress}
                  onChange={(event) => setProgress(goal.id, Number(event.target.value))}
                  className="w-full accent-[#8b5cf6]"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  updateResolution({
                    id: goal.id,
                    status: goal.status === "paused" ? "active" : "paused",
                  })
                }
                className="mt-4 text-xs text-white/55 underline decoration-white/20"
              >
                {goal.status === "paused" ? "Resume" : "Pause"}
              </button>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
