import { kolamPath } from "@/lib/kolam";

const growth = [0.64, 0.67, 0.7, 0.75, 0.79];

export function hash(text: string) {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0)!, 16777619);
  return value >>> 0;
}

export function coverKolam(slug: string, wide: boolean) {
  let seed = hash(slug);
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };

  const stage = growth[Math.floor(random() * growth.length)] + (wide ? 0.2 : 0);
  const scale = (wide ? 1.1 : 1.15) + random() * (wide ? 0.25 : 0.65);
  const tilt = Math.round(random() * 24 - 12);
  const across = 500 + (random() - 0.5) * (wide ? 100 : 400);
  const angle = (Math.abs(tilt) * Math.PI) / 180;
  const reach = 492 * scale * (Math.cos(angle) + Math.sin(angle) * 0.7);

  const points = kolamPath(stage)
    .match(/[\d.]+ [\d.]+/g)!
    .filter((_, i) => i % (wide ? 2 : 4) === 0)
    .map((point) => point.split(" ").map(Number));
  const midpoint = (i: number) => {
    const [a, b] = [points[i], points[(i + 1) % points.length]];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  const curves = points.map(([x, y], i) => `Q${x.toFixed(1)} ${y.toFixed(1)} ${midpoint(i)}`);

  const x = +across.toFixed(1);
  const y = +(reach + 30).toFixed(1);
  return {
    x, y, tilt, scale,
    path: `M${midpoint(points.length - 1)}${curves.join("")}Z`,
    place: `translate(${x} ${y}) rotate(${tilt}) scale(${scale.toFixed(3)}) translate(-500 -500)`,
  };
}
