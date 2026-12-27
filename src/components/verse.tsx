"use client";

import { useState } from "react";
import { useLanguage } from "@/components/language";
import { verses } from "@/lib/verses";

export function Verse() {
  const { hindi, t } = useLanguage();
  const [step, setStep] = useState(0);
  const { text, number, take } = verses[Math.max(step - 1, 0)];
  return (
    <div className="verse" aria-live="polite" aria-atomic="true">
      <button type="button" lang="sa" onClick={() => setStep((step + 1) % (verses.length + 1))}>{text}</button>
      {step > 0 && <p>{take[hindi ? 1 : 0]} <span>{t("gita")} {number}</span></p>}
    </div>
  );
}
