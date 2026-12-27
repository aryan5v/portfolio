"use client";

import { useState } from "react";
import { useLanguage } from "@/components/language";
import { verses } from "@/lib/verses";

function shuffled<T>(list: T[]) {
  const left = [...list];
  return list.map(() => left.splice(Math.floor(Math.random() * left.length), 1)[0]);
}

export function Verse() {
  const language = useLanguage().hindi ? 1 : 0;
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState(verses);
  const { text, source, number, take } = order[Math.max(step - 1, 0)];
  const next = () => {
    if (step === 0) setOrder([verses[0], ...shuffled(verses.slice(1))]);
    setStep((step + 1) % (verses.length + 1));
  };
  return (
    <div className="verse" aria-live="polite" aria-atomic="true">
      <button type="button" lang="sa" onClick={next}>{text}</button>
      {step > 0 && <p>{take[language]} <span>{source[language]}&nbsp;{number}</span></p>}
    </div>
  );
}
