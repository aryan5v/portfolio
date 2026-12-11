"use client";

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Aperture, BookOpen, Briefcase, GraduationCap, Mail, Users, X } from "lucide-react";
import { mountPanorama } from "./studio-panorama";

const wallItems = [
  { id: "socials", label: "Socials", icon: Users, color: "peach", x: .375, y: .36 },
  { id: "experience", label: "Experience", icon: Briefcase, color: "mint", x: .625, y: .36 },
  { id: "writing", label: "Blogs", icon: BookOpen, color: "gold", x: .375, y: .46 },
  { id: "education", label: "Education", icon: GraduationCap, color: "lilac", x: .625, y: .46 },
  { id: "interests", label: "Interests", icon: Aperture, color: "lilac", x: .375, y: .56 },
  { id: "contact", label: "Contact", icon: Mail, color: "sky", x: .625, y: .56 },
] as const;

type PanelId = (typeof wallItems)[number]["id"];
type Line = { command: string; text?: string; panel?: PanelId };
const commands = "socials · blogs · experience · education · interests · contact · outside · desk · clear · exit";

export function StudioScene({ sections }: { sections: Record<PanelId, ReactNode> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<HTMLElement>(null);
  const monitor = useRef<HTMLButtonElement>(null);
  const turn = useRef<HTMLButtonElement>(null);
  const motion = useRef<HTMLButtonElement>(null);
  const terminal = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    if (!canvas.current || !wall.current || !monitor.current || !turn.current || !motion.current || !terminal.current) return;
    const controller = new AbortController();
    mountPanorama({
      canvas: canvas.current,
      monitorButton: monitor.current,
      turn: turn.current,
      motion: motion.current,
      wall: wall.current,
      terminal: terminal.current,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    function syncPanel() {
      const dialogs = panels.current?.querySelectorAll("dialog");
      const id = location.hash.slice(1);
      dialogs?.forEach((dialog) => {
        if (dialog.id !== id && dialog.open) dialog.close();
      });
      const dialog = Array.from(dialogs ?? []).find((item) => item.id === id);
      if (dialog && !dialog.open) dialog.showModal();
    }
    syncPanel();
    addEventListener("popstate", syncPanel);
    addEventListener("hashchange", syncPanel);
    return () => {
      removeEventListener("popstate", syncPanel);
      removeEventListener("hashchange", syncPanel);
    };
  }, []);

  useEffect(() => {
    const log = output.current;
    const latest = log?.lastElementChild;
    if (log) log.scrollTop = lines.length && latest instanceof HTMLElement ? latest.offsetTop : 0;
  }, [lines]);

  function setCamera(detail: "monitor" | "desk" | "outside") {
    canvas.current?.dispatchEvent(new CustomEvent("studio:turn", { detail }));
  }

  function openTerminal() {
    flushSync(() => setZoomed(true));
    setCamera("monitor");
    input.current?.focus({ preventScroll: true });
  }

  function closeTerminal(direction: "desk" | "outside" = "desk") {
    setZoomed(false);
    setCamera(direction);
    canvas.current?.focus({ preventScroll: true });
  }

  function run(command: string) {
    const name = command.trim().toLowerCase();
    if (!name) return;
    if (name === "clear") {
      setLines([]);
      return;
    }
    if (name === "exit" || name === "desk" || name === "outside") {
      closeTerminal(name === "outside" ? "outside" : "desk");
      return;
    }
    const panel = wallItems.find(({ id }) => id === (name === "blogs" ? "writing" : name));
    const text = name === "help" || name === "ls" ? commands : "Command not found. Type help.";
    setLines((previous) => [...previous.slice(-3), { command: command.trim(), ...(panel ? { panel: panel.id } : { text }) }]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.current) return;
    const command = input.current.value;
    input.current.value = "";
    run(command);
  }

  return (
    <>
      <canvas ref={canvas} className="studio-canvas" aria-label="Studio. Drag, swipe, or use arrow keys to look around." tabIndex={0} />
      <nav ref={wall} className="studio-wall" aria-label="Portfolio sections" hidden={zoomed}>
        {wallItems.map(({ id, label, icon: Icon, color, x, y }) => (
          <a key={id} href={`#${id}`} data-u={x} data-v={y} className={`wall-bubble glass tint-${color}`} aria-haspopup="dialog">
            <span className="bubble-icon"><Icon size={17} strokeWidth={1.8} aria-hidden="true" /></span>
            {label}
          </a>
        ))}
      </nav>
      <button ref={monitor} type="button" className="studio-screen" aria-label="Open portfolio terminal" title="Open terminal" onClick={openTerminal} hidden />
      <div className="studio-controls" hidden={zoomed}>
        <button ref={motion} className="glass" type="button" hidden>Pause motion</button>
        <button ref={turn} className="glass" type="button" hidden>Look outside</button>
      </div>
      {zoomed && <button type="button" className="studio-back glass" onClick={() => closeTerminal()}>Back to room</button>}
      <div
        ref={terminal}
        className="desk-terminal"
        aria-label="Portfolio terminal"
        role="region"
        inert={!zoomed}
        data-open={zoomed}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            closeTerminal();
          }
        }}
      >
        <div className="terminal-chrome">aryan@studio</div>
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
      </div>
      <div ref={panels}>
        {wallItems.map(({ id, label, color }) => (
          <dialog
            key={id}
            id={id}
            className={`wall-panel glass tint-${color}`}
            aria-labelledby={`${id}-title`}
            onClose={() => {
              if (location.hash === "#" + id) history.replaceState(null, "", location.pathname + location.search);
            }}
          >
            <header className="panel-header">
              <h2 id={`${id}-title`}>{label}</h2>
              <form method="dialog"><button type="submit" aria-label="Close panel"><X size={20} aria-hidden="true" /></button></form>
            </header>
            <div className="panel-body">{sections[id]}</div>
          </dialog>
        ))}
      </div>
    </>
  );
}
