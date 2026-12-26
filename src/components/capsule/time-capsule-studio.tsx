"use client";

import { FormEvent, useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { useCapsuleStore } from "@/stores/capsule-store";

export function TimeCapsuleStudio() {
  const letters = useCapsuleStore((state) => state.letters);
  const addLetter = useCapsuleStore((state) => state.addLetter);
  const lockLetter = useCapsuleStore((state) => state.lockLetter);
  const deleteLetter = useCapsuleStore((state) => state.deleteLetter);
  const isUnlocked = useCapsuleStore((state) => state.isUnlocked);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [unlockDate, setUnlockDate] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const date = new Date(unlockDate);
      addLetter({
        title,
        message,
        unlockDate: date.toISOString(),
      });
      setTitle("");
      setMessage("");
      setUnlockDate("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the letter.");
    }
  }

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="2027 Time Capsule"
          title="Write to Your Future Self"
          description="Guest letters are private to this browser. Lock a letter only after choosing a future unlock date."
        />

        <form onSubmit={submit} className="glass mb-8 grid gap-4 rounded-3xl p-5">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
            placeholder="Letter title"
            className="h-11 rounded-xl border border-white/10 bg-white/5 px-4"
          />
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={8000}
            required
            placeholder="Dear future me..."
            className="min-h-40 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
          />
          <label className="text-sm text-white/55">
            Unlock date and time
            <input
              type="datetime-local"
              value={unlockDate}
              onChange={(event) => setUnlockDate(event.target.value)}
              required
              className="mt-2 block h-11 w-full rounded-xl border border-white/10 bg-[var(--color-deep)] px-3"
            />
          </label>
          {error && <p className="text-sm text-red-300">{error}</p>}
          <div><Button type="submit">Save letter</Button></div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {letters.map((letter) => {
            const unlocked = isUnlocked(letter, now);
            const remaining = Math.max(0, Date.parse(letter.unlockDate) - now);
            const days = Math.floor(remaining / 86400000);
            return (
              <article key={letter.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold">{letter.title}</h2>
                  <button type="button" onClick={() => deleteLetter(letter.id)} className="text-xs text-white/45">Delete</button>
                </div>
                {!letter.locked ? (
                  <>
                    <p className="mt-4 whitespace-pre-wrap text-sm text-white/65">{letter.message}</p>
                    <Button size="sm" className="mt-5" onClick={() => lockLetter(letter.id)}>Lock capsule</Button>
                  </>
                ) : unlocked ? (
                  <div className="mt-4">
                    <p className="text-xs text-neon">Unlocked</p>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-white/70">{letter.message}</p>
                  </div>
                ) : (
                  <div className="mt-5">
                    <p className="text-xs uppercase tracking-[0.18em] text-gold">Sealed</p>
                    <p className="mt-2 text-sm text-white/55">{days} days until unlock</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
