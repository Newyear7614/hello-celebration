"use client";
/* eslint-disable @next/next/no-img-element -- Object URLs are temporary browser-only media. */

import { ChangeEvent, useRef, useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

type Memory = {
  id: string;
  title: string;
  description: string;
  date: string;
  privacy: "private" | "local-share";
  kind: "image" | "video";
  url: string;
};

export function MemoryLane() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("2026-12-31");
  const [privacy, setPrivacy] = useState<Memory["privacy"]>("private");
  const [error, setError] = useState("");

  function addMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowed = file.type.startsWith("image/") || file.type.startsWith("video/");
    if (!allowed) {
      setError("Only image and video files are allowed.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setError("Media must be smaller than 25 MB.");
      return;
    }
    if (!title.trim()) {
      setError("Add a memory title before selecting media.");
      return;
    }
    setError("");
    setMemories((items) => [
      ...items,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        date,
        privacy,
        kind: file.type.startsWith("video/") ? "video" : "image",
        url: URL.createObjectURL(file),
      },
    ]);
    setTitle("");
    setDescription("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Memory Lane"
          title="Goodbye 2026"
          description="Build a private year recap on this device. Media stays as a temporary browser object and is never uploaded publicly."
        />

        <div className="glass mb-8 grid gap-4 rounded-3xl p-5 sm:grid-cols-2">
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Memory title" className="h-11 rounded-xl border border-white/10 bg-white/5 px-4" />
          <input type="date" value={date} min="2026-01-01" max="2026-12-31" onChange={(event) => setDate(event.target.value)} className="h-11 rounded-xl border border-white/10 bg-[var(--color-deep)] px-3" />
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} placeholder="What made this moment special?" className="min-h-24 rounded-xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-2" />
          <select value={privacy} onChange={(event) => setPrivacy(event.target.value as Memory["privacy"])} className="h-11 rounded-xl border border-white/10 bg-[var(--color-deep)] px-3">
            <option value="private">Private — never public</option>
            <option value="local-share">Available for local recap</option>
          </select>
          <input ref={inputRef} type="file" accept="image/*,video/*" onChange={addMedia} className="block w-full text-sm text-white/55 file:mr-3 file:rounded-lg file:border-0 file:bg-electric file:px-4 file:py-2 file:text-white" />
          {error && <p className="text-sm text-red-300 sm:col-span-2">{error}</p>}
        </div>

        {memories.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-sm text-white/50">No 2026 memories added yet.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {memories.map((memory) => (
              <article key={memory.id} className="glass overflow-hidden rounded-2xl">
                {memory.kind === "video" ? (
                  <video src={memory.url} controls className="aspect-video w-full object-cover" />
                ) : (
                  <img src={memory.url} alt="" className="aspect-video w-full object-cover" />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">{memory.title}</h2>
                    <button type="button" onClick={() => setMemories((items) => items.filter((item) => item.id !== memory.id))} className="text-xs text-white/45">Remove</button>
                  </div>
                  {memory.description && <p className="mt-2 text-sm text-white/55">{memory.description}</p>}
                  <p className="mt-3 text-xs text-white/35">{memory.date} · {memory.privacy === "private" ? "Private" : "Local recap"}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
