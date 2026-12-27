"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "@/components/language";

export function OfferingStage({ className, verse, children }: { className: string; verse: ReactNode; children: ReactNode }) {
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const flower = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    const near = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      const { runOffering } = await import("@/lib/offering-scene");
      if (!gone) stop = runOffering({ root: root.current!, stage: stage.current!, surface: surface.current!, flower: flower.current! });
    }, { rootMargin: "800px" });
    near.observe(root.current!);
    return () => {
      gone = true;
      near.disconnect();
      stop?.();
    };
  }, []);

  return (
    <div ref={root} className={`offering ${className}`}>
      <canvas ref={surface} className="water" aria-hidden="true" />
      <div className="shore">
        {verse}
        <div className="drawing">
          {children}
          <canvas ref={stage} aria-hidden="true" />
          <button ref={flower} type="button" className="flower" aria-label={t("shake")} />
        </div>
      </div>
    </div>
  );
}
