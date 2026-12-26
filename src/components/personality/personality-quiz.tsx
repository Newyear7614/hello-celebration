"use client";

import { useState } from "react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import {
  PERSONALITY_DISCLAIMER,
  QUIZ_QUESTIONS,
  buildShareText,
  scorePersonalityQuiz,
  type PersonalityResult,
} from "@/lib/personality/quiz";

export function PersonalityQuiz() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PersonalityResult | null>(null);

  function choose(optionId: string) {
    const question = QUIZ_QUESTIONS[index];
    const next = { ...answers, [question.id]: optionId };
    setAnswers(next);
    if (index === QUIZ_QUESTIONS.length - 1) {
      setResult(scorePersonalityQuiz(next));
    } else {
      setIndex(index + 1);
    }
  }

  async function share() {
    if (!result) return;
    const text = buildShareText(result);
    if (navigator.share) {
      await navigator.share({ title: "My HELLO 2027 personality", text });
    } else {
      await navigator.clipboard.writeText(text);
    }
  }

  return (
    <section className="py-16 sm:py-24">
      <Container narrow>
        {result ? (
          <div className="glass overflow-hidden rounded-3xl p-6 text-center sm:p-10">
            <p className="text-xs uppercase tracking-[0.24em]" style={{ color: result.accent }}>Your 2027 Personality</p>
            <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl sm:text-6xl" style={{ textShadow: `0 0 30px ${result.accent}55` }}>{result.type}</h1>
            <p className="mt-3 text-xl text-gold">{result.tagline}</p>
            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-base">{result.description}</p>
            <p className="mt-6 text-xs text-white/35">{PERSONALITY_DISCLAIMER}</p>
            <div className="mt-8 flex justify-center gap-3">
              <Button onClick={() => void share()}>Share result</Button>
              <Button variant="secondary" onClick={() => { setResult(null); setAnswers({}); setIndex(0); }}>Retake</Button>
            </div>
          </div>
        ) : (
          <>
            <SectionHeading eyebrow={`Question ${index + 1} of ${QUIZ_QUESTIONS.length}`} title={QUIZ_QUESTIONS[index].prompt} description={PERSONALITY_DISCLAIMER} />
            <div className="grid gap-3">
              {QUIZ_QUESTIONS[index].options.map((option) => (
                <button key={option.id} type="button" onClick={() => choose(option.id)} className="glass rounded-2xl px-5 py-5 text-left text-sm transition hover:border-electric/50 hover:bg-white/8 sm:text-base">
                  {option.label}
                </button>
              ))}
            </div>
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-electric to-neon" style={{ width: `${((index + 1) / QUIZ_QUESTIONS.length) * 100}%` }} />
            </div>
          </>
        )}
      </Container>
    </section>
  );
}
