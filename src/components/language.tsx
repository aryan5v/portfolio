"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { strings, topics, type Label } from "@/lib/strings";

const Hindi = createContext(false);
const subscribe = (update: () => void) => {
  window.addEventListener("languagechange", update);
  return () => window.removeEventListener("languagechange", update);
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const hindi = useSyncExternalStore(subscribe, () => document.documentElement.lang === "hi", () => false);
  return <Hindi.Provider value={hindi}>{children}</Hindi.Provider>;
}

export function useLanguage() {
  const hindi = useContext(Hindi);
  return { hindi, t: (id: Label) => strings[id][hindi ? 1 : 0] };
}

export function Text({ id }: { id: Label }) {
  return useLanguage().t(id);
}

export function Topic({ name }: { name: string }) {
  return useLanguage().hindi && Object.hasOwn(topics, name) ? topics[name] : name;
}

export function LocalDate({ date, month = "short", monthOnly = false }: { date: Date; month?: "long" | "short"; monthOnly?: boolean }) {
  const { hindi } = useLanguage();
  const label = date.toLocaleDateString(hindi ? "hi-IN" : "en-GB", {
    day: monthOnly ? undefined : "numeric",
    month: hindi ? "long" : month,
    year: "numeric",
    timeZone: "UTC",
  });
  return hindi ? label.replace("अक्तूबर", "अक्टूबर") : label.toLowerCase();
}

export function LanguageSwitch() {
  const { hindi } = useLanguage();
  const language = hindi ? "en" : "hi";
  const toggle = () => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem("language", language);
    } catch {}
    window.dispatchEvent(new Event("languagechange"));
  };
  return <button type="button" className="language-switch" lang={language} onClick={toggle}>{hindi ? "english" : "हिन्दी"}</button>;
}
