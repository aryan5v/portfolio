"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useLanguage } from "@/components/language";

export type Photo = { name: string; width: number; height: number; caption: string; alt: string };

const SMALL_EDGE = 1400;

function image({ name, width, height }: Photo) {
  if (process.env.NODE_ENV !== "production" && name.startsWith("placeholder-")) {
    const src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"/>`)}`;
    return { src, width, height };
  }
  const smallWidth = Math.round(width * Math.min(1, SMALL_EDGE / Math.max(width, height)));
  return {
    src: `/photos/${name}-large.webp`,
    srcSet: `/photos/${name}-small.webp ${smallWidth}w, /photos/${name}-large.webp ${width}w`,
    width,
    height,
  };
}

export function PhotoRoll({ photos: originals }: { photos: Photo[] }) {
  const { t } = useLanguage();
  const photos = originals.map((photo) => photo.name.startsWith("placeholder-")
    ? { ...photo, caption: photo.caption ? t("caption") : "", alt: t("placeholder") }
    : photo);
  const describe = ({ alt, caption }: Photo) => alt || caption || t("untitled");
  const roll = useRef<HTMLOListElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const keepInPlace = () => strip.current?.scrollTo({ left: current * strip.current.clientWidth, behavior: "instant" });
    window.addEventListener("resize", keepInPlace);
    return () => window.removeEventListener("resize", keepInPlace);
  }, [current]);

  const show = (index: number) => {
    if (!photos[index] || !strip.current) return;
    strip.current.scrollTo({ left: index * strip.current.clientWidth, behavior: "instant" });
    setCurrent(index);
  };
  const open = (index: number) => {
    viewer.current?.showModal();
    show(index);
  };
  const close = () => viewer.current?.close();

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    show(current + step);
  };
  const onStripClick = (event: MouseEvent) => {
    if (!(event.target instanceof HTMLImageElement)) close();
  };

  return (
    <>
      <ol className="roll" ref={roll}>
        {photos.map((photo, i) => (
          <li key={photo.name} style={{ "--ratio": photo.width / photo.height } as React.CSSProperties}>
            <button type="button" aria-haspopup="dialog" onClick={() => open(i)}>
              <img
                {...image(photo)}
                alt={describe(photo)}
                sizes={`min(100vw, ${Math.round((82 * photo.width) / photo.height)}vh, 60rem)`}
                loading={i ? "lazy" : "eager"}
                decoding="async"
              />
            </button>
            {photo.caption && <p className="caption">{photo.caption}</p>}
          </li>
        ))}
      </ol>

      <dialog
        ref={viewer}
        className="viewer"
        aria-label={t("viewer")}
        onKeyDown={onKeyDown}
        onClose={() => roll.current?.querySelectorAll("button")[current]?.focus()}
      >
        <ol
          className="strip"
          ref={strip}
          onClick={onStripClick}
          onScroll={({ currentTarget }) => setCurrent(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))}
        >
          {photos.map((photo, i) => (
            <li key={photo.name} aria-hidden={i !== current}>
              <img
                {...image(photo)}
                alt={describe(photo)}
                sizes={`min(100vw, ${Math.round((100 * photo.width) / photo.height)}vh)`}
                loading={Math.abs(i - current) < 2 ? "eager" : "lazy"}
                decoding="async"
              />
            </li>
          ))}
        </ol>
        <div className="viewer-bar">
          <p className="caption" role="status">
            <span>{photos[current]?.caption}</span> {current + 1} / {photos.length}
          </p>
          <button type="button" aria-label={t("previous")} aria-disabled={current === 0} onClick={() => show(current - 1)}>←</button>
          <button type="button" aria-label={t("nextPhoto")} aria-disabled={current === photos.length - 1} onClick={() => show(current + 1)}>→</button>
          <button type="button" onClick={close}>{t("close")}</button>
        </div>
      </dialog>
    </>
  );
}
