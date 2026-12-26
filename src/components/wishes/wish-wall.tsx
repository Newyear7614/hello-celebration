"use client";

import { FormEvent, useEffect, useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";

type Wish = {
  id: string;
  name: string;
  country: string;
  message: string;
  likes: number;
  approved: boolean;
};

const seed: Wish[] = [
  { id: "seed-1", name: "Global Guest", country: "Worldwide", message: "May every heart find hope and courage in 2027.", likes: 0, approved: true },
];

export function WishWall() {
  const [wishes, setWishes] = useState<Wish[]>(() => {
    if (typeof window === "undefined") return seed;
    try {
      const stored = window.localStorage.getItem("hello2027-wishes");
      return stored ? (JSON.parse(stored) as Wish[]) : seed;
    } catch {
      return seed;
    }
  });
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("hello2027-wishes", JSON.stringify(wishes));
    } catch {
      // Storage can be unavailable in privacy mode.
    }
  }, [wishes]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = message.trim().replace(/[<>]/g, "");
    if (clean.length < 3) {
      setStatus("Please enter a meaningful wish.");
      return;
    }
    setWishes((items) => [
      ...items,
      {
        id: crypto.randomUUID(),
        name: name.trim() || "Anonymous",
        country: country.trim() || "Worldwide",
        message: clean,
        likes: 0,
        approved: false,
      },
    ]);
    setName("");
    setCountry("");
    setMessage("");
    setStatus("Wish submitted for local moderation. It will not appear publicly until approved.");
  }

  function approve(id: string) {
    setWishes((items) => items.map((wish) => wish.id === id ? { ...wish, approved: true } : wish));
  }

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading eyebrow="Global Wish Wall" title="A Worldwide Wish" description="Public entries are text-only and rejected here if moderation is not approved." />

        <form onSubmit={submit} className="glass mb-8 grid gap-4 rounded-3xl p-5 sm:grid-cols-2">
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={50} placeholder="Your name (optional)" className="h-11 rounded-xl border border-white/10 bg-white/5 px-4" />
          <input value={country} onChange={(event) => setCountry(event.target.value)} maxLength={50} placeholder="Country (optional)" className="h-11 rounded-xl border border-white/10 bg-white/5 px-4" />
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={280} required placeholder="Share one wish for 2027..." className="min-h-28 rounded-xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-2" />
          <div className="sm:col-span-2"><Button type="submit">Submit wish</Button></div>
          {status && <p className="text-xs text-white/55 sm:col-span-2">{status}</p>}
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {wishes.map((wish) => wish.approved && (
            <article key={wish.id} className="glass rounded-2xl p-5">
              <p className="text-lg leading-7 text-white/85">&ldquo;{wish.message}&rdquo;</p>
              <div className="mt-5 flex items-center justify-between text-xs text-white/45">
                <span>{wish.name} · {wish.country}</span>
                <button type="button" onClick={() => setWishes((items) => items.map((item) => item.id === wish.id ? { ...item, likes: item.likes + 1 } : item))} className="rounded-full border border-white/10 px-3 py-1">♥ {wish.likes}</button>
              </div>
            </article>
          ))}
        </div>

        {wishes.some((wish) => !wish.approved) && (
          <div className="mt-8 rounded-2xl border border-gold/20 p-5">
            <p className="mb-3 text-xs uppercase tracking-[0.18em] text-gold">Local moderation queue</p>
            {wishes.filter((wish) => !wish.approved).map((wish) => (
              <div key={wish.id} className="flex items-center justify-between gap-3 border-t border-white/5 py-3 text-sm">
                <span className="text-white/60">{wish.message}</span>
                <Button size="sm" variant="secondary" onClick={() => approve(wish.id)}>Approve locally</Button>
              </div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
