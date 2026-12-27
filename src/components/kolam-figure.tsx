"use client";

import { useEffect, useRef } from "react";
import { kolamPath } from "@/lib/kolam";
import { useLanguage } from "@/components/language";

const VIEW_BOX = "0 0 1000 1000";
const FOLLOW_MS = 90;

export function KolamFigure() {
  const { t } = useLanguage();
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const line = path.current;
    const figure = line?.ownerSVGElement;
    const page = figure?.closest<HTMLElement>(".home");
    if (!line || !figure || !page) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let last = 0;
    let shown = 0;

    const target = () => {
      const rect = page.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      return range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 0;
    };
    const draw = (now: number) => {
      const goal = target();
      if (goal === shown) {
        frame = 0;
        return;
      }
      shown += (goal - shown) * (1 - Math.exp(-(now - last) / FOLLOW_MS));
      last = now;
      if (Math.abs(goal - shown) < 0.0002) shown = goal;
      line.setAttribute("d", kolamPath(shown));
      line.style.setProperty("--fold", String(shown));
      frame = shown === goal ? 0 : requestAnimationFrame(draw);
    };
    const request = () => {
      if (!visible || reduced.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        return;
      }
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    });
    observer.observe(figure);
    const links = page.querySelector<HTMLElement>(".links");
    const resize = new ResizeObserver(() => {
      if (links) page.style.setProperty("--contact-height", `${links.offsetHeight}px`);
      request();
    });
    resize.observe(page);
    if (links) resize.observe(links);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    reduced.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reduced.removeEventListener("change", request);
    };
  }, []);

  return (
    <div className="curve">
      <svg className="curve-live" viewBox={VIEW_BOX} preserveAspectRatio="xMinYMid" role="img" aria-label={t("curve")}>
        <path ref={path} d={kolamPath(0)} />
      </svg>
      <svg className="curve-still" viewBox={VIEW_BOX} preserveAspectRatio="xMinYMid" role="img" aria-label={t("still")}>
        <path d={kolamPath(1)} />
      </svg>
    </div>
  );
}
