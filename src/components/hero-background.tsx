"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function HeroBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;
    const syncPlayback = () => {
      setReducedMotion(preference.matches);
      if (preference.matches || userPaused || !inView || document.hidden) {
        video.pause();
      } else {
        void video.play().catch(() => setPlaying(false));
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(video);
    preference.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [userPaused]);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          id="hero-background-video"
          className="absolute inset-0 h-full w-full object-cover object-[center_38%] opacity-[0.52] grayscale"
          poster="/ascii-hero-poster.jpg"
          loop muted playsInline preload="none" tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source src="/ascii-art-21st.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(247,246,242,0.4)_0%,rgba(247,246,242,0.2)_45%,rgba(247,246,242,0.02)_100%)]" />
      </div>
      {!reducedMotion && (
        <button
          type="button"
          onClick={() => {
            if (!playing && !userPaused) {
              void videoRef.current?.play().catch(() => setPlaying(false));
            } else {
              setUserPaused(!userPaused);
            }
          }}
          aria-controls="hero-background-video"
          className="absolute bottom-2 right-3 z-10 inline-flex min-h-9 items-center gap-2 px-2 text-[11px] text-foreground hover:bg-background/70"
        >
          {playing ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
          {playing ? "Pause background" : "Play background"}
        </button>
      )}
    </>
  );
}
