"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { flushSync } from "react-dom";
import { Mail, Pause, Play, SkipForward, SquareTerminal, X } from "lucide-react";
import { films, MonitorFilm } from "./monitor-film";

const StudioDepth = dynamic(() => import("./studio-depth"), { ssr: false });

const objects = [
  { id: "socials", label: "Socials", item: "camera", color: "peach" },
  { id: "writing", label: "Blogs", item: "books", color: "gold" },
  { id: "interests", label: "Interests", item: "car", color: "coral" },
  { id: "education", label: "Education", item: "campus", color: "lilac" },
  { id: "experience", label: "Experience", item: "mac", color: "mint" },
  { id: "contact", label: "Contact", item: "contact", color: "sky" },
] as const;

// These contours follow the objects inside their responsive hit areas.
const contours = {
  frame: "M0 0H100V100H0Z",
  camera: "M9 89V25H35L39 8H61L66 25H91V89Z",
  books: "M10 89V4H93V89Z",
  car: "M5 85L9 69L24 51L53 47V26H59V32L74 48L80 51V32H96V54L93 55Q95 79 88 86Z",
  campus: "M12 89V40L38 36L49 11L60 36L86 40V89Z",
  mac: "M6 79V22L16 9H86L95 22V79Q95 84 90 84H11Q6 84 6 79Z",
  papers: "M7 85V21L24 8H96V85Z",
};

function ObjectGlow({ item }: { item: keyof typeof contours }) {
  return (
    <svg className="object-glow" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path d={contours[item]} pathLength="100" />
    </svg>
  );
}

type PanelId = (typeof objects)[number]["id"];
type Line = { command: string; text?: ReactNode; panel?: PanelId };
type Sections = Record<PanelId, ReactNode>;
const commands = "socials · blogs · resume · experience · education · interests · contact · photo · clear · exit";

export function StudioScene({ sections }: { sections: Sections }) {
  const monitor = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDialogElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    function syncPanel() {
      const dialogs = Array.from(panels.current?.querySelectorAll("dialog") ?? []);
      const id = location.hash.slice(1);
      if (id === "writing") {
        location.replace("/blogs/");
        return;
      }
      for (const dialog of dialogs) {
        if (dialog.id !== id && dialog.open) dialog.close();
      }
      const selected = dialogs.find((dialog) => dialog.id === id);
      if (selected && !selected.open) {
        setZoomed(false);
        selected.showModal();
        selected.querySelector(".panel-body")?.scrollTo(0, 0);
      }
    }
    syncPanel();
    addEventListener("hashchange", syncPanel);
    return () => removeEventListener("hashchange", syncPanel);
  }, []);

  useEffect(() => {
    const log = output.current;
    const latest = log?.lastElementChild;
    if (log) log.scrollTop = lines.length && latest instanceof HTMLElement ? latest.offsetTop : 0;
  }, [lines]);

  function openTerminal() {
    setFilm(null);
    flushSync(() => setZoomed(true));
    input.current?.focus({ preventScroll: true });
  }

  function closeTerminal() {
    flushSync(() => setZoomed(false));
    monitor.current?.focus({ preventScroll: true });
  }

  function run(command: string) {
    const name = command.trim().toLowerCase();
    if (!name) return;
    if (name === "clear") {
      setLines([]);
    } else if (name === "photo" || name === "outside") {
      artwork.current?.showModal();
      return;
    } else if (name === "exit" || name === "desk") {
      closeTerminal();
      return;
    } else {
      const panel = objects.find(({ id }) => id === (name === "blogs" ? "writing" : name));
      const text = name === "resume" || name === "résumé"
        ? <a href="/resume_aryan.pdf" target="_blank" rel="noopener noreferrer">Open résumé ↗</a>
        : name === "help" || name === "ls" ? commands : "Unknown command. Type help.";
      setLines((previous) => [
        ...previous.slice(-3),
        { command: command.trim(), ...(panel ? { panel: panel.id } : { text }) },
      ]);
    }
    input.current?.focus({ preventScroll: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.current) return;
    const command = input.current.value;
    input.current.value = "";
    run(command);
  }

  return (
    <div className="studio" data-zoomed={zoomed} onKeyDown={(event) => {
      if (zoomed && !artwork.current?.open && event.key === "Escape") closeTerminal();
    }}>
      <a href="#contact" className="contact-link glass" aria-haspopup="dialog" hidden={zoomed}>
        <Mail size={16} aria-hidden="true" /> Contact
      </a>
      <div className="room"
        onPointerMove={(event) => {
          if (zoomed || event.pointerType !== "mouse") return;
          const x = .5 - event.clientX / window.innerWidth;
          const y = .5 - event.clientY / window.innerHeight;
          event.currentTarget.style.setProperty("--shadow-x", x * 20 + "px");
          event.currentTarget.style.setProperty("--shadow-y", y * 9 + "px");
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--shadow-x");
          event.currentTarget.style.removeProperty("--shadow-y");
        }}
      >
        <nav className="objects" aria-label="Explore the studio" inert={zoomed}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
            const item = event.target.closest<HTMLElement>(".object, .artwork");
            if (!item) return;
            const box = item.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width;
            const y = (event.clientY - box.top) / box.height;
            item.style.setProperty("--angle", (x - .5) * 23 + "deg");
            item.style.setProperty("--shine", x * 100 + "% " + y * 100 + "%");
          }}
        >
          {objects.filter((object) => object.id !== "contact").map(({ id, label, item, color }) => (
            <a key={id} href={id === "writing" ? "/blogs/" : `#${id}`} className={`object ${item} tint-${color}`} aria-haspopup={id === "writing" ? undefined : "dialog"}>
              <ObjectGlow item={item} />
              <span className="object-label glass">{label}</span>
            </a>
          ))}
          <a href="/resume_aryan.pdf" target="_blank" rel="noopener noreferrer" className="object papers tint-sky">
            <ObjectGlow item="papers" />
            <span className="object-label glass">Résumé</span>
          </a>
          <button
            type="button"
            className="artwork"
            aria-label="Enlarge the football photograph"
            onClick={() => artwork.current?.showModal()}
          ><ObjectGlow item="frame" /></button>
        </nav>
        <StudioDepth />
        <div className="screen">
          {!zoomed && film === null && <ObjectGlow item="frame" />}
          {film !== null && <MonitorFilm index={film} paused={paused} />}
          <button ref={monitor} type="button" className="screen-preview" aria-label="Open portfolio terminal" onClick={openTerminal} hidden={zoomed || film !== null}>
            <span className="screen-user">aryan@studio ~</span>
            <span className="screen-command">❯ <span>open portfolio</span><i /></span>
          </button>
          <div className="film-controls" hidden={zoomed}>
            {film !== null && (
              <button type="button" aria-label="Open portfolio terminal" title="Open terminal" onClick={openTerminal}>
                <SquareTerminal size={16} />
              </button>
            )}
            <button type="button"
              aria-label={film === null ? "Play monitor scenes" : paused ? "Resume scene" : "Pause scene"}
              title={film === null ? "Play monitor scenes" : paused ? "Resume scene" : "Pause scene"}
              onClick={() => {
                if (film === null) { setFilm(0); setPaused(false); }
                else setPaused(!paused);
              }}>
              {film === null || paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            </button>
            {film !== null && (
              <button type="button" aria-label="Next scene" title={films[(film + 1) % films.length]} onClick={() => setFilm((film + 1) % films.length)}>
                <SkipForward size={14} fill="currentColor" />
              </button>
            )}
          </div>
          <section className="desk-terminal" aria-label="Portfolio terminal" hidden={!zoomed}>
            <div className="terminal-chrome">aryan@studio ~</div>
            <div ref={output} className="terminal-output" role="log" tabIndex={0}>
              {lines.length === 0 && <p>Type <button type="button" onClick={() => run("help")}>help</button> to explore.</p>}
              {lines.map(({ command, panel, text }, index) => (
                <div key={index} className="terminal-entry">
                  <p className="terminal-echo">❯ {command}</p>
                  {panel ? <div className="terminal-result">{sections[panel]}</div> : <p>{text}</p>}
                </div>
              ))}
            </div>
            <form className="terminal-prompt" onSubmit={submit}>
              <span aria-hidden="true">❯</span>
              <input ref={input} aria-label="Portfolio command" placeholder="help" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80} />
              <button type="submit">Run</button>
            </form>
          </section>
        </div>
      </div>
      {zoomed && <button type="button" className="studio-back glass" onClick={closeTerminal}>Back to room</button>}
      <dialog ref={artwork} className="print-view" aria-label="Two football players high-fiving on the pitch" onClick={() => artwork.current?.close()}>
        <form method="dialog"><button type="submit" aria-label="Close print" className="glass"><X size={18} /></button></form>
      </dialog>
      <div ref={panels}>
        {objects.filter(({ id }) => id !== "writing").map(({ id, label, item, color }) => (
          <dialog
            key={id}
            id={id}
            className={`wall-panel glass tint-${color} panel-${item}`}
            aria-labelledby={`${id}-title`}
            onClick={(event) => {
              if (event.currentTarget !== event.target) return;
              const box = event.currentTarget.getBoundingClientRect();
              if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) event.currentTarget.close();
            }}
            onClose={() => {
              if (location.hash === "#" + id) history.replaceState(null, "", location.pathname + location.search);
            }}
          >
            <header className="panel-header">
              <h2 id={`${id}-title`}>{label}</h2>
              <form method="dialog"><button type="submit" aria-label="Close panel"><X size={20} aria-hidden="true" /></button></form>
            </header>
            <div className="panel-body" tabIndex={0}>{sections[id]}</div>
          </dialog>
        ))}
      </div>
    </div>
  );
}
