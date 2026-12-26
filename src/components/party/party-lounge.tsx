"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";

type PartyMessage = { id: string; room: string; text: string; createdAt: number };

export function PartyLounge() {
  const [room, setRoom] = useState("public-lounge");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<PartyMessage[]>([]);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    channelRef.current?.close();
    const channel = new BroadcastChannel(`hello2027-party:${room}`);
    channel.onmessage = (event: MessageEvent<PartyMessage>) => {
      setMessages((items) => [...items, event.data].slice(-100));
    };
    channelRef.current = channel;
    return () => channel.close();
  }, [room]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = text.trim().slice(0, 500).replace(/[<>]/g, "");
    if (!clean) return;
    const message = { id: crypto.randomUUID(), room, text: clean, createdAt: Date.now() };
    channelRef.current?.postMessage(message);
    setMessages((items) => [...items, message].slice(-100));
    setText("");
  }

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Virtual Party"
          title="Celebrate Together"
          description="Browser tab-to-tab rooms use BroadcastChannel. Cross-device live rooms require a deployed Socket.IO server."
        />
        <div className="glass rounded-3xl p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-white/55">Guest name
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="Your name" className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3" />
            </label>
            <label className="text-xs text-white/55">Room
              <input value={room} onChange={(event) => setRoom(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} maxLength={60} className="mt-2 h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3" />
            </label>
          </div>
          <div className="mt-5 min-h-64 rounded-2xl border border-white/10 bg-black/10 p-4">
            {messages.length === 0 ? (
              <p className="text-sm text-white/40">Open this room in another browser tab to exchange messages.</p>
            ) : messages.map((message) => (
              <p key={message.id} className="mb-2 rounded-lg bg-white/5 px-3 py-2 text-sm">
                <strong className="mr-2 text-neon">{name || "Guest"}:</strong>{message.text}
              </p>
            ))}
          </div>
          <form onSubmit={submit} className="mt-4 flex gap-3">
            <input value={text} onChange={(event) => setText(event.target.value)} maxLength={500} placeholder="Message the room..." className="h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-4" />
            <Button type="submit">Send</Button>
          </form>
        </div>
      </Container>
    </section>
  );
}
