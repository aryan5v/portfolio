"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useTextScramble } from "@/components/ui/text-scramble";
import { Text } from "@/components/language";

const NAME = "aryan kumar";
const NAME_IN_HINDI = "आर्यन";

let greeted = false;

export function Wordmark() {
  const { scrambled, scramble } = useTextScramble(NAME, NAME_IN_HINDI);

  useEffect(() => {
    if (greeted) return;
    greeted = true;
    console.log("Hey, if you're reading this tell me why: 1@aryank.xyz");
  }, []);

  return (
    <Link
      prefetch={false}
      href="/"
      className="wordmark"
      data-scrambling={scrambled !== null}
      onPointerEnter={scramble}
      onFocus={scramble}
      onClick={scramble}
    >
      <span>{NAME}</span>
      {scrambled !== null && <span className="scrambled" aria-hidden="true">{scrambled}</span>}
    </Link>
  );
}

export function ThemeSwitch() {
  const toggle = () => {
    const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  };
  return (
    <button type="button" className="theme-switch" onClick={toggle}>
      <span className="in-dark"><Text id="light" /></span>
      <span className="in-light"><Text id="dark" /></span>
    </button>
  );
}
