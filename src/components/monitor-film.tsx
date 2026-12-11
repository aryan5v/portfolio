"use client";

import { useEffect, useRef } from "react";

export const films = ["Sunset pass", "Starlight"] as const;

function drawPass(ctx: CanvasRenderingContext2D, t: number, steer: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, 174);
  sky.addColorStop(0, "#503f79");
  sky.addColorStop(.65, "#fc8361");
  sky.addColorStop(1, "#ffd486");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 900, 310);
  ctx.fillStyle = "#fff1c4";
  ctx.beginPath();
  ctx.arc(465 - steer * 12, 134, 50, 0, Math.PI * 2);
  ctx.fill();
  // Project a moving height field, drawing the far ridges first.
  const speed = t * 2;
  for (let row = 70; row >= 0; row--) {
    const z = 2.1 + (row - speed % 1) * .37;
    const depth = z + speed * .37;
    const scale = 420 / z;
    ctx.beginPath();
    ctx.moveTo(0, 310);
    for (let px = 0; px <= 900; px += 4) {
      const x = (px - 450) / scale + steer * .7;
      const edge = Math.min(1, Math.abs(x + Math.sin(depth * .52) * .7) / (2 + z * .15));
      const peaks = 1.2 + .43 * Math.cos(x * 1.8 + depth) + .25 * Math.sin(x * 4 - depth * .6)
        + .13 * Math.sin(x * 9 + depth) + .05 * Math.sin(26 * x);
      ctx.lineTo(px, 151 + scale * (1.1 - edge * edge * peaks * z * .074));
    }
    ctx.lineTo(900, 310);
    ctx.fillStyle = `hsl(${252 + z * 3} 34% ${10 + z * 1.65}%)`;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,181,136,.23)";
    ctx.stroke();
  }
}

function drawStars(ctx: CanvasRenderingContext2D, t: number, steer: number) {
  const cx = 450 + steer * 150;
  const cy = 155 + 28 * Math.sin(t * .3);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 430);
  glow.addColorStop(0, "#488b9c");
  glow.addColorStop(.3, "#233365");
  glow.addColorStop(1, "#05091d");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 900, 310);
  ctx.strokeStyle = "#dbfcff";
  for (let i = 1; i < 1500; i++) {
    const z = 1 - (i * .618034 + t * .095) % 1;
    const x = 220 * Math.sin(i * 123.456) / z;
    const y = 220 * Math.cos(i * 89.123) / z;
    if (Math.abs(x) > 620 || Math.abs(y) > 220) continue;
    const trail = z / (z + .013);
    ctx.lineWidth = .7 + .55 / z;
    ctx.globalAlpha = 1 - z;
    ctx.beginPath();
    ctx.moveTo(cx + x * trail, cy + y * trail);
    ctx.lineTo(cx + x, cy + y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function MonitorFilm({ index, paused }: { index: number; paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(0);
  const position = useRef(0);
  const elapsed = useRef(0);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d", { alpha: false });
    if (!ctx) return;
    let frame = 0;
    let last = performance.now();
    const paint = (now: number) => {
      if (now === last || now - last >= 1000 / 30) {
        elapsed.current += Math.min(80, now - last) / 1000;
        last = now;
        position.current += (target.current - position.current) * .085;
        (index === 0 ? drawPass : drawStars)(ctx, elapsed.current, position.current);
      }
      if (!paused) frame = requestAnimationFrame(paint);
    };
    paint(last);
    return () => cancelAnimationFrame(frame);
  }, [index, paused]);
  return (
    <canvas ref={canvas} width={900} height={310} aria-label={films[index]}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        target.current = 2 * (event.clientX - rect.left) / rect.width - 1;
      }}
      onPointerLeave={() => { target.current = 0; }}
    />
  );
}
