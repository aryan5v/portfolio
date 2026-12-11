"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { mountPanorama } from "./studio-panorama";

const destinations: Record<string, string> = {
  about: "home",
  experience: "experience",
  writing: "writing",
  education: "education",
  interests: "outside",
  contact: "contact",
};

const commandList = "about · experience · writing · education · interests · contact · outside · desk · clear · exit";

export function StudioScene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const monitor = useRef<HTMLButtonElement>(null);
  const turn = useRef<HTMLButtonElement>(null);
  const motion = useRef<HTMLButtonElement>(null);
  const terminal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<string[]>([]);

  useEffect(() => {
    if (!canvas.current || !monitor.current || !turn.current || !motion.current) return;
    const controller = new AbortController();
    mountPanorama({
      canvas: canvas.current,
      monitorButton: monitor.current,
      turn: turn.current,
      motion: motion.current,
      signal: controller.signal,
    });
    return () => controller.abort();
  }, []);

  function run(command: string) {
    const name = command.trim().toLowerCase();
    if (!name) return;
    if (name === "clear") {
      setEntries([]);
      return;
    }
    if (name === "exit") {
      terminal.current?.close();
      return;
    }
    if (name === "outside" || name === "desk") {
      terminal.current?.close();
      canvas.current?.focus({ preventScroll: true });
      canvas.current?.dispatchEvent(new CustomEvent("studio:turn", { detail: name }));
      return;
    }
    if (Object.hasOwn(destinations, name)) {
      const destination = document.getElementById(destinations[name]);
      terminal.current?.close();
      if (!destination) return;
      history.pushState(null, "", "#" + destination.id);
      destination.scrollIntoView();
      destination.querySelector<HTMLElement>("h1, h2, a")?.focus({ preventScroll: true });
      return;
    }
    setEntries((previous) => [
      ...previous.slice(-5),
      "> " + command.trim(),
      name === "help" || name === "ls" ? commandList : "Command not found. Type help.",
    ]);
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
      <canvas
        ref={canvas}
        className="studio-canvas"
        aria-label="360° studio. Drag, swipe, or use the arrow keys to turn."
        tabIndex={0}
      />
      <button
        ref={monitor}
        type="button"
        className="studio-screen"
        aria-label="Open portfolio terminal"
        onClick={() => {
          terminal.current?.showModal();
          input.current?.focus();
        }}
        hidden
      />
      <div className="studio-controls">
        <button ref={motion} type="button" hidden>Pause motion</button>
        <button ref={turn} type="button" hidden>Look outside</button>
      </div>
      <dialog ref={terminal} className="studio-editor" aria-labelledby="studio-editor-title">
        <div className="studio-editor-bar">
          <span id="studio-editor-title">aryan@studio</span>
          <form method="dialog"><button type="submit">Close</button></form>
        </div>
        <div className="terminal-body">
          <p>Type <code>help</code> to explore.</p>
          <div className="terminal-shortcuts" aria-label="Terminal shortcuts">
            {["writing", "experience", "outside"].map((command) => (
              <button type="button" key={command} onClick={() => run(command)}>{command}</button>
            ))}
          </div>
          {entries.length > 0 && <pre role="log">{entries.join("\n")}</pre>}
          <form className="terminal-prompt" onSubmit={submit}>
            <label htmlFor="terminal-command" aria-label="Portfolio command">❯</label>
            <input ref={input} id="terminal-command" type="text" placeholder="help" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={80} />
            <button type="submit">Run</button>
          </form>
        </div>
      </dialog>
    </>
  );
}
