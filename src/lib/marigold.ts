import { head, stem } from "@/lib/offering-hand";

const SIZE = 60;
const TILT = 0.6;
const RINGS = [
  [0.88, 13, -0.1], [0.98, 15, 0.03], [1, 15, 0.17], [0.94, 15, 0.3], [0.83, 13, 0.43],
  [0.69, 11, 0.54], [0.53, 9, 0.63], [0.36, 7, 0.695], [0.19, 4, 0.73],
];
const ROOT = -0.42;

const lean = (head.lean * Math.PI) / 180;
const across = [Math.cos(lean), -Math.sin(lean)];
const up = [-Math.sin(lean), -Math.cos(lean)];

let seed = 11;
const jitter = (range: number) => {
  seed = (seed * 48271) % 2147483647;
  return (seed / 2147483647 - 0.5) * 2 * range;
};

const petals = RINGS.flatMap(([radius, count, height], ring) => {
  const turn = ring * 47 + jitter(6);
  return Array.from({ length: count }, (_, i) => {
    const angle = ((turn + (360 * i) / count + jitter(3.5)) * Math.PI) / 180;
    return {
      ring,
      angle,
      height,
      reach: radius * (1.005 + jitter(0.035)),
      width: ((2 * Math.PI * radius) / count) * (1.26 + jitter(0.06)),
      shape: (ring < 4 ? 0 : ring < 7 ? 2 : 4) + (i % 2),
    };
  });
});

const clamp = (t: number) => Math.min(Math.max(t, 0), 1);
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const project = (x: number, depth: number, height: number) => {
  const rise = height + depth * TILT;
  return [(across[0] * x + up[0] * rise) * SIZE, (across[1] * x + up[1] * rise) * SIZE];
};

/** Where every petal sits, back to front, from a tight bud (0) to the full flower (1). */
export function bloom(open: number) {
  return petals
    .map(({ ring, angle, height, reach, width, shape }, id) => {
      const t = ease(clamp(open * 1.7 - (ring / RINGS.length) * 0.7));
      const lift = ease(clamp(open * 1.7 - ((ring - 1.5) / RINGS.length) * 0.7 - 0.1));
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const spread = mix(0.2 - ring * 0.02, Math.atan2(reach, height - ROOT), t);
      const length = mix(0.8 + ring * 0.012, Math.hypot(reach, height - ROOT), t);
      const tip = Math.sin(spread) * length;
      const root = mix(0.17 - ring * 0.012, 0, t);
      const wide = mix(0.4 - ring * 0.02, width, t);
      const base = project(root * cos, root * sin, mix(-0.3, height, lift));
      const end = project(tip * cos, tip * sin, ROOT + Math.cos(spread) * length);
      const side = project(-sin * wide, cos * wide, 0);
      const order = t > 0.5 ? ring + (sin < 0 ? 200 : -100) : sin < 0 ? 100 - ring : ring;
      const matrix = [end[0] - base[0], end[1] - base[1], side[0], side[1], head.x + base[0], head.y + base[1]];
      return { id, shape, order: order - sin * 0.5, matrix };
    })
    .sort((a, b) => a.order - b.order);
}

/** The stem and flower head after swinging round the pinch by `swing`, with the head nodding by `nod`. */
export function swung(swing: number, nod: number) {
  const { tail, bend, neck, end, pinch } = stem;
  const turn = ([x, y]: number[], angle: number, [cx, cy]: number[]) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos];
  };
  const tip = turn(end, swing, pinch);
  const throat = turn([tip[0] + neck[0] - end[0], tip[1] + neck[1] - end[1]], swing + nod, tip);
  return { tail, bend: turn(bend, swing * 0.35, pinch), neck: throat, tip, angle: swing + nod };
}
