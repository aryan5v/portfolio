"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";

const LATIN = "abcdefghijklmnopqrstuvwxyz0123456789/<>";
const DEVANAGARI = "अआकखगचजटडतदनपबमयरलवशसह";
const STEP_MS = 28;
const STEPS = 24;
const HOLD_STEPS = 32;

const pick = (characters: string) => characters[Math.floor(Math.random() * characters.length)];
const noise = () => pick(Math.random() < 0.5 ? LATIN : DEVANAGARI);

function resolve(target: string[], step: number) {
  const settled = (step / STEPS) * target.length;
  return target.map((character, i) => (character === " " || i < settled ? character : noise())).join("");
}

/** Scrambles into `via`, holds it briefly, then resolves back to `text`. */
export function useTextScramble(text: string, via: string) {
  const [scrambled, setScrambled] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const scramble = ({ currentTarget }: SyntheticEvent<HTMLElement>) => {
    if (timer.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(via), (s) => s.segment);
    let step = 0;
    timer.current = setInterval(() => {
      const back = step - STEPS - HOLD_STEPS;
      if (back >= STEPS || document.hidden || currentTarget.getBoundingClientRect().bottom <= 0) {
        clearInterval(timer.current);
        timer.current = undefined;
        setScrambled(null);
        return;
      }
      setScrambled(back < 0 ? resolve(letters, Math.min(step, STEPS)) : resolve(Array.from(text), back));
      step++;
    }, STEP_MS);
  };

  return { scrambled, scramble };
}
