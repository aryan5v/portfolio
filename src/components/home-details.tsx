"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/language";
import { background, university, type BackgroundEntry } from "@/lib/strings";
import { work } from "@/lib/profile";

export function Introduction({ home = false }: { home?: boolean }) {
  const { t } = useLanguage();
  return (
    <>
      {work.map((line) => (
        <p key={line[0]}>{line.map((part) => typeof part === "string" ? t(part) : <a key={part.href} href={part.href}>{part.text}</a>)}</p>
      ))}
      {home && <p>{t("next")} <Redacted /></p>}
    </>
  );
}

export function Experience({ detailed = false }: { detailed?: boolean }) {
  const { hindi, t } = useLanguage();
  function entry(row: BackgroundEntry, Heading: "h3" | "h4") {
    const [title, date, detail] = hindi ? row.hi : [row.title, row.date, row.detail];
    return (
      <li key={row.title}>
        <Heading>{row.href ? <a href={row.href}>{title}</a> : title}</Heading>
        {date && <span className="date">{date}</span>}
        {detailed && <p>{detail}</p>}
      </li>
    );
  }
  return (
    <section aria-labelledby="background">
      <h2 id="background">{t("background")}</h2>
      <ul className="entries">
        {background.map((row) => entry(row, "h3"))}
        <li>
          <h3><a href={university.href} lang="en">{university.title}</a></h3>
          <ul className="campus">
            {university.roles.map((role) => entry(role, "h4"))}
            {detailed
              ? university.campusJobs.map((role) => entry(role, "h4"))
              : (
                <li>
                  <h4>
                    {university.campusJobs.map((role, index) => (
                      <Fragment key={role.title}>
                        {index > 0 && ", "}
                        <a href={role.href}>{role.short?.[hindi ? 1 : 0] ?? (hindi ? role.hi[0] : role.title)}</a>
                      </Fragment>
                    ))}
                  </h4>
                </li>
              )}
          </ul>
        </li>
      </ul>
    </section>
  );
}

function Redacted() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className="redacted"
      aria-label={t("soon")}
      data-open={open}
      onClick={() => setOpen((value) => !value)}
      onBlur={() => setOpen(false)}
    >
      {t("secret")}
    </button>
  );
}

const tiles = [
  ["madrid", "⚽"],
  ["ronaldo", "7"],
  ["aprilia", "🏍️"],
  ["racing", "🏎️"],
  ["cricket", "🏏"],
  ["ping", "🏓"],
  ["cars", "🚗"],
  ["photos", "📸"],
  ["books", "📚"],
] as const;

function play(button: HTMLButtonElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || button.dataset.playing) return;
  button.dataset.playing = "true";
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) stop();
  });
  function stop() {
    delete button.dataset.playing;
    observer.disconnect();
  }
  observer.observe(button);
  Promise.allSettled(button.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(stop);
}

export function Pastimes({ photos, books }: { photos: boolean; books: boolean }) {
  const { t } = useLanguage();
  return (
    <ul className="pastimes">
      {tiles.map(([id, icon]) => {
        const linked = (id === "photos" && photos) || (id === "books" && books);
        const playable = !linked && ["racing", "photos", "ping", "ronaldo"].includes(id);
        return (
          <li key={id} data-tile={id} style={{ gridArea: id }}>
            {playable ? (
              <button type="button" aria-label={t(id)} onClick={(event) => play(event.currentTarget)}>
                <span aria-hidden="true">{icon}</span>
                {id === "racing" && <i aria-hidden="true"><b /><b /><b /><b /><b /></i>}
              </button>
            ) : (
              <span role="img" aria-hidden={linked} aria-label={t(id)}>{icon}</span>
            )}
            {linked && <Link prefetch={false} href={`/${id}/`} aria-label={t(id)} />}
          </li>
        );
      })}
    </ul>
  );
}
