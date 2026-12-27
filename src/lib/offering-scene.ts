import { createMahseer } from "@/lib/mahseer";
import { bloom, swung } from "@/lib/marigold";
import { LANDINGS } from "@/lib/offering-landings";
import { arm, calyx, fingers, hand, head, loose, petals, size, stem, thumb } from "@/lib/offering-hand";
import { createWater, LEAD } from "@/lib/water";

const MARGIN = { left: 96, top: 44, right: 44 };
const MIRROR = 0.62;
const CURL = [-7, -6, -5];
const REACH = 0.62;
const LOOSE_LIMIT = 11;

type Petal = { fromX: number; fromY: number; x: number; y: number; turn: number; seconds: number; age: number; seen: number; leaving: boolean };
type Parts = { root: HTMLElement; stage: HTMLCanvasElement; surface: HTMLCanvasElement; flower: HTMLButtonElement };

const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);
const layer = () => {
  const canvas = document.createElement("canvas");
  return { canvas, pen: canvas.getContext("2d")! };
};

export function runOffering({ root, stage, surface, flower }: Parts) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pen = stage.getContext("2d")!;
  const behind = layer();
  const blossom = layer();
  const mirror = layer();
  const water = createWater(surface, mirror.canvas);
  const shoal = water && createMahseer((x, y, force) => water.ring(x, y, force));
  const shapes = {
    hand: new Path2D(hand),
    thumb: new Path2D(thumb),
    calyx: new Path2D(calyx),
    loose: new Path2D(loose),
    petals: petals.map((d) => new Path2D(d)),
    fingers: fingers.map(({ joints, links }) => ({ joints, links: links.map((d) => new Path2D(d)) })),
  };

  let colors = { hand: "", page: "", accent: "" };
  let unit = 1;
  let density = 1;
  let depth = 0;
  let offset = 0;
  let open = reduced.matches ? 1 : 0;
  let painted = -1;
  let swing = 0;
  let speed = 0;
  let nod = 0;
  let nodSpeed = 0;
  let grip: { id: number; from: number; to: number; moved: boolean } | null = null;
  let shedAt = 0;
  let loosePetals: Petal[] = [];
  let dropped = false;
  let visible = false;
  let afloat = false;
  let calm = false;
  let frame = 0;
  let last = 0;
  let stale = true;

  const origin = (target: CanvasRenderingContext2D, zoom: number) => target.setTransform(zoom, 0, 0, zoom, MARGIN.left * zoom, MARGIN.top * zoom);
  const outlined = (target: CanvasRenderingContext2D, path: Path2D, fill: string, line = 4.6 / Math.max(unit, 0.01)) => {
    target.strokeStyle = colors.page;
    target.lineWidth = Math.min(line, 5.4);
    target.stroke(path);
    target.fillStyle = fill;
    target.fill(path);
  };

  const readColors = () => {
    const probe = getComputedStyle(root);
    colors = { hand: probe.fill, page: probe.backgroundColor, accent: probe.stroke };
    const dot = layer();
    dot.canvas.width = dot.canvas.height = 1;
    const mix = (color: string) => {
      dot.pen.fillStyle = color;
      dot.pen.fillRect(0, 0, 1, 1);
      return [...dot.pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((n) => n / 255);
    };
    water?.tint(mix(probe.color), mix(colors.page)[0] < 0.5);
    painted = -1;
  };

  const measure = () => {
    const drawing = stage.parentElement!.getBoundingClientRect();
    const box = surface.getBoundingClientRect();
    if (!drawing.width) return;
    unit = drawing.width / size.width;
    density = Math.min(window.devicePixelRatio || 1, 2);
    const below = box.height - LEAD;
    depth = below / unit;
    const width = (MARGIN.left + size.width + MARGIN.right) * unit;
    const height = (MARGIN.top + size.height) * unit;
    const fit = (canvas: HTMLCanvasElement, w: number, h: number) => {
      canvas.width = Math.round(w * density);
      canvas.height = Math.round(h * density);
    };
    fit(stage, width, height + below);
    fit(behind.canvas, width, height + 20 * unit);
    fit(blossom.canvas, 200 * unit, 200 * unit);
    mirror.canvas.width = Math.round(width);
    mirror.canvas.height = Math.round(height);
    offset = drawing.left - box.left;
    Object.assign(stage.style, { left: `${-MARGIN.left * unit}px`, top: `${-MARGIN.top * unit}px`, width: `${width}px`, height: `${height + below}px` });
    const pond = { left: Math.max(offset - drawing.width * 1.4, 0), right: box.width, height: below, unit };
    water?.resize(box.width, box.height, Math.min(density, 1.5), { x: offset - MARGIN.left * unit, y: height, width, height }, MIRROR, pond);
    shoal?.resize(pond, reduced.matches);
    painted = -1;
  };

  const paintFlower = () => {
    const { pen: target, canvas } = blossom;
    const zoom = unit * density;
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.clearRect(0, 0, canvas.width, canvas.height);
    const base = new DOMMatrix([zoom, 0, 0, zoom, (100 - head.x) * zoom, (100 - head.y) * zoom]);
    const cup = () => {
      target.setTransform(base);
      outlined(target, shapes.calyx, colors.hand);
    };
    const cupped = open < 0.4;
    if (!cupped) cup();
    target.lineJoin = "round";
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.strokeStyle = colors.page;
    target.lineWidth = (0.7 + 1.1 * Math.min(open * 2, 1)) * density;
    target.fillStyle = colors.accent;
    for (const { shape, matrix } of bloom(open)) {
      const petal = new Path2D();
      petal.addPath(shapes.petals[shape], base.multiply(new DOMMatrix(matrix)));
      target.stroke(petal);
      target.fill(petal);
    }
    if (cupped) cup();
  };

  const paintHand = () => {
    const { pen: target, canvas } = behind;
    const zoom = unit * density;
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.clearRect(0, 0, canvas.width, canvas.height);
    for (const { joints, links } of shapes.fingers) {
      origin(target, zoom);
      const poses = links.map((_, i) => {
        const [x, y] = joints[i];
        target.translate(x, y);
        target.rotate((CURL[i] * (1 - open) * Math.PI) / 180);
        target.translate(-x, -y);
        return target.getTransform();
      });
      for (let i = links.length - 1; i >= 0; i--) {
        target.setTransform(poses[i]);
        outlined(target, links[i], colors.hand);
      }
    }
    origin(target, zoom);
    outlined(target, shapes.hand, colors.hand);
  };

  const paintLoose = (target: CanvasRenderingContext2D, zoom: number, mirrored: boolean) => {
    target.fillStyle = colors.accent;
    for (const petal of loosePetals) {
      if (petal.age <= 0 || petal.seen <= 0) continue;
      const t = Math.min(petal.age / petal.seconds, 1);
      const sway = Math.sin(t * Math.PI * 3) * (1 - t);
      const water = size.height + petal.y;
      const y = petal.fromY + (water - petal.fromY) * t * (1.3 - 0.3 * t);
      const flat = 1 - 0.45 * clamp((t - 0.9) * 10, 0, 1);
      origin(target, zoom);
      target.globalAlpha = petal.seen * Math.min(petal.age * 4, 1);
      target.translate(petal.fromX + (petal.x - petal.fromX) * t + sway * 13, mirrored ? size.height - petal.y / MIRROR - (water - y) : y);
      target.scale(1, flat);
      target.rotate((petal.turn * Math.PI) / 180 + sway * 0.6);
      target.fill(shapes.loose);
    }
    target.globalAlpha = 1;
  };

  const paint = () => {
    const zoom = unit * density;
    if (painted !== open) {
      paintHand();
      paintFlower();
      painted = open;
    }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, stage.width, stage.height);
    pen.drawImage(behind.canvas, 0, 0);

    const { tail, bend, neck, tip, angle } = swung(swing, nod);
    origin(pen, zoom);
    pen.lineCap = "round";
    const stalk = new Path2D();
    stalk.moveTo(tail[0], tail[1]);
    stalk.bezierCurveTo(bend[0], bend[1], neck[0], neck[1], tip[0], tip[1]);
    for (const [color, width] of [[colors.page, 9.2], [colors.hand, 4.6]] as const) {
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.stroke(stalk);
    }
    outlined(pen, shapes.thumb, colors.hand);
    pen.translate(tip[0], tip[1]);
    pen.rotate(angle);
    pen.drawImage(blossom.canvas, head.x - stem.end[0] - 100, head.y - stem.end[1] - 100, blossom.canvas.width / zoom, blossom.canvas.height / zoom);

    if (water) {
      const { pen: target, canvas } = mirror;
      target.setTransform(1, 0, 0, 1, 0, 0);
      target.clearRect(0, 0, canvas.width, canvas.height);
      const rows = Math.round((MARGIN.top + size.height) * zoom);
      target.drawImage(stage, 0, 0, stage.width, rows, 0, 0, canvas.width, canvas.height);
      paintLoose(target, unit, true);
    }
    paintLoose(pen, zoom, false);
  };

  const ringAt = (x: number, y: number, force: number) => water?.ring(offset + x * unit, y * unit, force);

  const drop = (landing: { x: number; y: number; turn: number; seconds: number; delay: number }) => {
    const { tip } = swung(swing, nod);
    const middle = { x: tip[0] + head.x - stem.end[0], y: tip[1] + head.y - stem.end[1] };
    loosePetals.push({ ...landing, fromX: middle.x + clamp(landing.x - middle.x, -46, 46) * 0.6, fromY: middle.y + 30, age: -landing.delay, seen: 1, leaving: false });
    const staying = loosePetals.filter((petal) => !petal.leaving);
    if (staying.length > LOOSE_LIMIT) staying[0].leaving = true;
  };
  const shed = (push: number, count: number) => {
    if (open < 0.9) return;
    for (let i = 0; i < count; i++) {
      const x = clamp(head.x + push * 26 + (Math.random() - 0.5) * 150, -40, 250);
      drop({ x, y: 18 + Math.random() * depth * 0.55, turn: Math.random() * 180 - 90, seconds: 3.2 + Math.random() * 2.4, delay: i * 0.4 });
    }
  };

  const goal = () => {
    if (reduced.matches) return 1;
    const box = stage.parentElement!.getBoundingClientRect();
    return clamp(((window.innerHeight - box.top) / box.height - 0.35) / 0.7, 0, 1);
  };

  const move = (seconds: number, now: number) => {
    const target = goal();
    open += (target - open) * (1 - Math.exp(-seconds / 0.14));
    if (Math.abs(target - open) < 0.002) open = target;
    if (open === 1 && !dropped) {
      dropped = true;
      LANDINGS.forEach(drop);
      water?.stir(0.5);
      ringAt(arm.x, 0, 0.5);
    } else if (open < 0.6 && dropped) {
      dropped = false;
      loosePetals.forEach((petal) => { petal.leaving = true; });
    }

    const steps = Math.ceil(seconds / 0.008);
    const slice = seconds / steps;
    for (let i = 0; i < steps; i++) {
      const pull = grip?.moved ? (REACH * Math.tanh((grip.to - grip.from) / REACH) - swing) * 260 - speed * 17 : -swing * 46 - speed * 1.5;
      speed += pull * slice;
      swing += speed * slice;
      nodSpeed += (-(nod - swing * 0.35) * 150 - nodSpeed * 5 - pull * 0.16) * slice;
      nod += nodSpeed * slice;
    }
    if (Math.abs(speed) > 3.1 && now - shedAt > 1400) {
      shedAt = now;
      shed(Math.sign(speed), 1);
    }
    const swinging = !!grip?.moved || Math.abs(swing) + Math.abs(nod) > 0.0015 || Math.abs(speed) + Math.abs(nodSpeed) > 0.01;
    if (!swinging) swing = speed = nod = nodSpeed = 0;

    let falling = false;
    for (const petal of loosePetals) {
      const landed = petal.age >= petal.seconds;
      if (!landed) petal.age += seconds;
      if (!landed && petal.age >= petal.seconds && !petal.leaving) {
        ringAt(petal.x, petal.y, 0.7);
        shoal?.notice(offset + petal.x * unit, petal.y * unit, true);
      }
      if (petal.leaving) petal.seen -= seconds * 1.6;
      falling ||= petal.age < petal.seconds || petal.leaving;
    }
    loosePetals = loosePetals.filter((petal) => petal.seen > 0);
    return open !== target || swinging || falling;
  };

  const tick = (now: number) => {
    frame = 0;
    if (!visible) return;
    if (calm && now - last < 30) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const seconds = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    const moving = move(seconds, now);
    const redraw = moving || stale;
    if (redraw) paint();
    stale = moving;
    const rippling = water?.step(seconds) ?? false;
    if (water && shoal) {
      if (afloat) shoal.step(seconds);
      water.draw(redraw, shoal.shape());
    }
    calm = !moving && !rippling;
    if (!calm || (shoal && afloat)) frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    calm = false;
    if (frame || !visible) return;
    if (reduced.matches) return stale ? rest() : undefined;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    open = 1;
    swing = speed = nod = nodSpeed = 0;
    grip = null;
    dropped = true;
    loosePetals = [];
    LANDINGS.forEach((landing) => drop({ ...landing, delay: -landing.seconds }));
    loosePetals.forEach((petal) => { petal.age = petal.seconds; });
    water?.still();
    paint();
    if (shoal) water?.draw(true, shoal.shape());
    stale = false;
  };
  const refresh = () => {
    measure();
    stale = true;
    wake();
  };

  const angleOf = (event: PointerEvent) => {
    const box = stage.parentElement!.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / unit - stem.pinch[0], (event.clientY - box.top) / unit - stem.pinch[1]];
    return Math.atan2(x, -y);
  };
  const grab = (event: PointerEvent) => {
    if (event.button || reduced.matches) return;
    flower.setPointerCapture(event.pointerId);
    grip = { id: event.pointerId, from: angleOf(event) - swing, to: 0, moved: false };
    grip.to = grip.from + swing;
  };
  const drag = (event: PointerEvent) => {
    if (grip?.id !== event.pointerId) return;
    grip.to = angleOf(event);
    if (Math.abs(grip.to - grip.from - swing) > 0.03) grip.moved = true;
    if (grip.moved) flower.dataset.held = "true";
    wake();
  };
  const release = (event: PointerEvent) => {
    if (grip?.id !== event.pointerId) return;
    const tapped = !grip.moved && event.type === "pointerup";
    grip = null;
    delete flower.dataset.held;
    if (tapped) shake();
    wake();
  };
  const shake = () => {
    if (reduced.matches) return;
    speed += speed < 0 ? -2.6 : 2.6;
    shedAt = performance.now();
    shed(Math.sign(speed), 3);
    wake();
  };
  const press = (event: MouseEvent) => {
    if (event.detail === 0) shake();
  };
  const nudge = (event: KeyboardEvent) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!way || reduced.matches) return;
    event.preventDefault();
    speed += way * 1.6;
    wake();
  };

  let trail = { x: 0, y: 0, at: 0 };
  const touch = (event: PointerEvent) => {
    if (!water || reduced.matches) return;
    const box = surface.getBoundingClientRect();
    const [x, y, now] = [event.clientX - box.left, event.clientY - box.top - LEAD, performance.now()];
    const pressed = event.type === "pointerdown";
    if (y < -20 || (!pressed && (event.pointerType !== "mouse" || now - trail.at < 130 || Math.hypot(x - trail.x, y - trail.y) < 26))) return;
    trail = { x, y, at: now };
    water.ring(x, y, pressed ? 0.9 : 0.28);
    if (pressed) shoal?.notice(x, y, false);
    wake();
  };

  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (target === root) visible = isIntersecting;
      else afloat = isIntersecting;
    }
    if (visible) wake();
  });
  const resize = new ResizeObserver(refresh);
  const theme = new MutationObserver(() => {
    readColors();
    stale = true;
    wake();
  });

  readColors();
  measure();
  if (reduced.matches) rest();
  else {
    open = goal();
    dropped = false;
    paint();
    if (shoal) water?.draw(true, shoal.shape());
  }
  root.dataset.live = "true";

  watch.observe(root);
  watch.observe(surface);
  resize.observe(root);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const listening = new AbortController();
  const { signal } = listening;
  const stop = () => {
    cancelAnimationFrame(frame);
    visible = false;
    root.dataset.live = "false";
    listening.abort();
    watch.disconnect();
    resize.disconnect();
    theme.disconnect();
  };
  window.addEventListener("scroll", () => { if (goal() !== open) wake(); }, { passive: true, signal });
  reduced.addEventListener("change", () => { dropped = false; loosePetals = []; refresh(); }, { signal });
  surface.addEventListener("webglcontextlost", stop, { signal });
  surface.addEventListener("pointerdown", touch, { passive: true, signal });
  surface.addEventListener("pointermove", touch, { passive: true, signal });
  flower.addEventListener("pointerdown", grab, { signal });
  flower.addEventListener("pointermove", drag, { signal });
  flower.addEventListener("pointerup", release, { signal });
  flower.addEventListener("pointercancel", release, { signal });
  flower.addEventListener("click", press, { signal });
  flower.addEventListener("keydown", nudge, { signal });
  return stop;
}
