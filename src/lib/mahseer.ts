const FLAT = 2.4;
const JOINTS = 12;
const LINK = 1 / JOINTS;
const RINGS = [0, 0.012, 0.04, 0.09, 0.16, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.84, 0.92, 1];
const CRUISE = 0.3;
const SUN = 0.62;
const BODY = 0;
const FIN = 1;
const DORSAL = 2;

export const FLOATS = 8;
export const SHOAL_LIMIT = 4;

type Point = [number, number];
type Interest = { x: number; y: number; wait: number; patience: number; strong: boolean; reached: boolean };
type Fish = {
  length: number; heading: number; turn: number; speed: number; beat: number; glint: number; course: number; restless: number;
  spine: Point[]; near: number; interest: Interest | null; bored: number;
};
type Pond = { left: number; right: number; height: number; unit: number };

const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);
const between = (low: number, high: number) => low + Math.random() * (high - low);
const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const girth = (s: number) => (s < 0.36 ? Math.sin((Math.PI / 2) * (s / 0.36) ** 0.62) : 1 - 0.62 * ((s - 0.36) / 0.64) ** 1.3);

const swimmer = (x: number, y: number, heading: number, length: number): Fish => ({
  length, heading, turn: 0, speed: length * CRUISE, beat: between(0, 6), glint: -between(2, 9), course: heading, restless: between(2, 7),
  spine: Array.from({ length: JOINTS + 1 }, (_, i) => [x - Math.cos(heading) * i * LINK * length, y - Math.sin(heading) * i * LINK * length]),
  near: 0, interest: null, bored: 0,
});

/** Golden mahseer in still water. Positions are in pixels along the water, and FLAT times that away from the viewer. */
export function createMahseer(ripple: (x: number, y: number, force: number) => void) {
  let pond: Pond = { left: 0, right: 0, height: 0, unit: 1 };
  let shoal: Fish[] = [];
  let mesh = new Float32Array(0);
  let filled = 0;

  const put = ([x, y]: Point, s: number, v: number, kind: number, fish: number, [tilt, light]: Point) => {
    mesh.set([x, y, s, v, kind, fish, tilt, light], filled);
    filled += FLOATS;
  };

  const draw = (swimming: Fish, fish: number) => {
    const { length, spine, beat, speed } = swimming;
    const size = length * (0.82 + 0.3 * clamp(spine[0][1] / FLAT / pond.height, 0, 1));
    const vigour = 0.5 + 0.7 * clamp(speed / length / 1.2, 0, 1);
    const at = (s: number) => {
      const place = clamp(s, 0, 1) * JOINTS;
      const i = Math.min(Math.floor(place), JOINTS - 1);
      const t = place - i;
      const [a, b] = [spine[i], spine[i + 1]];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const far = Math.hypot(dx, dy) || 1;
      const sway = length * vigour * (0.004 + 0.07 * s ** 2.6) * Math.sin(beat - s * 4.2);
      return [a[0] + dx * t - (dy / far) * sway, a[1] + dy * t + (dx / far) * sway];
    };
    const frame = (s: number) => {
      const [x, y] = at(s);
      const [ax, ay] = at(Math.max(s - 0.04, 0));
      const [bx, by] = at(Math.min(s + 0.04, 1));
      const far = Math.hypot(bx - ax, by - ay) || 1;
      const back = [(bx - ax) / far, (by - ay) / far];
      const seen = Math.hypot(back[0], back[1] / FLAT);
      const across = [-back[1] / FLAT / seen, back[0] / seen];
      const spread = Math.hypot(back[1] * across[0] - (back[0] / FLAT) * across[1], 0.5 * across[1]);
      const light = (0.5 + 0.5 * Math.cos(2 * (Math.atan2(back[1], back[0]) - SUN))) ** 5;
      const place = (behind: number, side: number): Point => [
        x + (back[0] * behind + across[0] * spread * side) * size,
        y / FLAT + ((back[1] / FLAT) * behind + across[1] * spread * side) * size,
      ];
      return { place, sheen: [-across[1], light] as Point };
    };
    const fan = (sheen: Point, points: [Point, number, number][], kind = FIN) => {
      for (let i = 1; i < points.length - 1; i++)
        for (const [spot, s, v] of [points[0], points[i], points[i + 1]]) put(spot, s, v, kind, fish, sheen);
    };

    const paddle = Math.sin(beat * 0.4) * 0.015;
    for (const [root, scale] of [[0.27, 1], [0.6, 0.72]]) {
      const from = frame(root);
      for (const side of [-1, 1]) {
        const place = (behind: number, out: number) => from.place(behind * scale, side * out * scale);
        fan(from.sheen, [
          [place(0, 0.05), 0, 0.5], [place(0.05 + paddle, 0.13), 0.7, 0], [place(0.12 + paddle, 0.175), 1, 0],
          [place(0.16 + paddle, 0.155), 1, 0.6], [place(0.13, 0.09), 0.8, 1], [place(0.08, 0.04), 0.2, 1],
        ]);
      }
    }
    const { place: tail, sheen: flick } = frame(1);
    for (const side of [-1, 1])
      fan(flick, [
        [tail(-0.02, 0), 0, 0.5], [tail(0, side * 0.036), 0.1, 1], [tail(0.1, side * 0.085), 0.5, 1], [tail(0.24, side * 0.15), 1, 1],
        [tail(0.2, side * 0.085), 0.9, 0.5], [tail(0.12, side * 0.03), 0.7, 0.1], [tail(0.085, 0), 0.55, 0],
      ]);
    const [front, rear] = [frame(0.4).place(0, 0), frame(0.57).place(0, 0)];
    const crest: Point = [front[0] * 0.25 + rear[0] * 0.75, front[1] * 0.25 + rear[1] * 0.75 - size * 0.145];
    fan([0, 0], [[front, 0, 0], [crest, 1, 0.5], [rear, 0, 1]], DORSAL);

    let last: [Point, Point, Point] | null = null;
    RINGS.forEach((s, i) => {
      const half = 0.092 * girth(s);
      const from = frame(s);
      const next: [Point, Point, Point] = [from.place(0, -half), from.place(0, half), from.sheen];
      if (last) {
        const t = RINGS[i - 1];
        for (const [spot, along, side] of [
          [last[0], t, -1], [last[1], t, 1], [next[0], s, -1], [last[1], t, 1], [next[0], s, -1], [next[1], s, 1],
        ] as [Point, number, number][]) put(spot, along, side, BODY, fish, along === s ? next[2] : last[2]);
      }
      last = next;
    });
  };

  const steer = (fish: Fish, seconds: number) => {
    const { length, spine, interest } = fish;
    const [x, y] = spine[0];
    const deep = pond.height * FLAT;
    fish.bored = Math.max(fish.bored - seconds, 0);
    fish.restless -= seconds;
    if (fish.restless < 0) {
      fish.restless = between(6, 13);
      fish.course = (Math.random() < 0.72 === Math.cos(fish.heading) > 0 ? 0 : Math.PI) + between(-0.55, 0.55);
    }

    let want = [Math.cos(fish.course), Math.sin(fish.course)];
    let pace = CRUISE * (1 + 0.15 * Math.sin(fish.beat * 0.13));
    let nosing = false;
    if (interest) {
      interest.wait -= seconds;
      if (interest.wait <= 0) {
        const [dx, dy] = [interest.x - x, interest.y - y];
        const far = Math.hypot(dx, dy);
        const reach = length * (interest.strong ? 0.13 : 0.45);
        want = [dx / (far || 1), dy / (far || 1)];
        pace = clamp(((far - reach) / length) * 1.1, 0.03, interest.strong ? 1.35 : 0.6);
        nosing = far < reach * 1.5;
        if (nosing && !interest.reached) {
          interest.reached = true;
          interest.patience = between(1.6, 3.4);
          if (interest.strong) ripple(interest.x, interest.y / FLAT, 0.3);
        }
        interest.patience -= seconds;
        if (interest.patience < 0) {
          fish.interest = null;
          fish.bored = between(3, 6);
          fish.restless = between(5, 9);
          fish.course = Math.atan2(-dy, -dx) + between(-0.9, 0.9);
        }
      }
    }

    const ahead = [x + Math.cos(fish.heading) * length * 0.6, y + Math.sin(fish.heading) * length * 0.6];
    const wall = length * 0.9;
    const firm = fish.interest ? 0.5 : 2.4;
    const [top, bottom] = [deep * 0.1, deep * 0.8];
    want[0] += (clamp((pond.left + wall - ahead[0]) / wall, 0, 1) - clamp((ahead[0] - pond.right + wall) / wall, 0, 1)) * firm;
    want[1] += (clamp((top + wall - ahead[1]) / wall, 0, 1) - clamp((ahead[1] - bottom + wall) / wall, 0, 1)) * firm;
    if (!fish.interest && (ahead[0] < pond.left + wall / 2 || ahead[0] > pond.right - wall / 2)) fish.course = ahead[0] < pond.left + wall ? between(-0.5, 0.5) : Math.PI + between(-0.5, 0.5);

    for (const other of shoal) {
      if (other === fish) continue;
      for (const mine of [ahead, spine[0], spine[5]])
        for (const theirs of [other.spine[0], other.spine[5], other.spine[10]]) {
          const [dx, dy] = [mine[0] - theirs[0], mine[1] - theirs[1]];
          const far = Math.hypot(dx, dy) || 1;
          const room = length * 0.8;
          if (far > room) continue;
          const push = (1 - far / room) * (nosing ? 0.8 : 1.6);
          want[0] += (dx / far) * push;
          want[1] += (dy / far) * push;
        }
    }

    const off = wrap(Math.atan2(want[1], want[0]) - fish.heading);
    const roused = !!fish.interest && fish.interest.wait <= 0 && !fish.interest.reached;
    const agile = roused ? (fish.interest?.strong ? 3.4 : 1.8) : 0.6;
    fish.turn += (clamp(off * (roused ? 4 : 1.2), -agile, agile) - fish.turn) * (1 - Math.exp(-seconds * (roused ? 9 : 2.5)));
    fish.heading = wrap(fish.heading + fish.turn * seconds);
    const wish = length * pace * (fish.interest ? Math.max(Math.cos(off), 0.3) : 1);
    fish.speed += (wish - fish.speed) * (1 - Math.exp(-seconds * (wish > fish.speed ? 2.8 : 3.2)));
    fish.beat += seconds * (1.3 + 6.5 * (fish.speed / length) + Math.abs(fish.turn) * 1.4);
    fish.glint = fish.glint > 1.2 ? -between(6, 14) : fish.glint + seconds * (fish.glint < 0 ? 1 : 1.3);
    fish.near += ((fish.interest && fish.interest.wait <= 0 ? 1 : 0) - fish.near) * (1 - Math.exp(-seconds * 1.2));

    spine[0] = [x + Math.cos(fish.heading) * fish.speed * seconds, y + Math.sin(fish.heading) * fish.speed * seconds];
    trail(fish);
  };

  const trail = ({ spine, length, heading }: Fish) => {
    let along = heading + Math.PI;
    for (let i = 1; i <= JOINTS; i++) {
      const [px, py] = spine[i - 1];
      const bend = clamp(wrap(Math.atan2(spine[i][1] - py, spine[i][0] - px) - along), -0.13, 0.13);
      along += bend;
      spine[i] = [px + Math.cos(along) * LINK * length, py + Math.sin(along) * LINK * length];
    }
  };

  return {
    resize(next: Pond, still: boolean) {
      const wide = next.right - next.left;
      const count = still ? 2 : wide < 600 ? 3 : SHOAL_LIMIT;
      const grown = next.unit / pond.unit;
      const moved = shoal.length !== count || still;
      const scale = [(x: number) => next.left + ((x - pond.left) / (pond.right - pond.left || 1)) * wide, next.height / (pond.height || 1)] as const;
      pond = next;
      if (moved) {
        const spots = still ? [[0.37, 0.42, 0.35], [0.62, 0.66, 2.75]] : [[0.24, 0.36, 0.2], [0.7, 0.62, 2.9], [0.45, 0.72, -0.3], [0.1, 0.6, 0.1]];
        shoal = spots.slice(0, count).map(([x, y, heading], i) => swimmer(pond.left + x * wide, y * pond.height * FLAT, heading, Math.min(pond.unit * 146, wide * 0.27) * [1, 0.88, 0.95, 0.82][i]));
        if (still) shoal.forEach((fish, i) => {
          fish.spine.forEach((joint, j) => { joint[1] += (i ? -1 : 1) * j * j * 0.42 * pond.unit; });
          fish.beat = 1.1 + i * 2;
        });
      } else shoal.forEach((fish) => {
        const [dx, dy] = [scale[0](fish.spine[0][0]) - fish.spine[0][0], fish.spine[0][1] * (scale[1] - 1)];
        fish.spine.forEach((joint) => { joint[0] += dx; joint[1] += dy; });
        fish.length *= grown;
        fish.speed *= grown;
        trail(fish);
      });
      mesh = new Float32Array(shoal.length * FLOATS * (4 * 12 + 2 * 15 + 3 + 6 * (RINGS.length - 1)));
    },
    /** Something touched the water: a petal is worth a closer look, a finger only a glance. */
    notice(x: number, y: number, strong: boolean) {
      const spot = { x, y: y * FLAT };
      if (shoal.some(({ interest, length }) => interest && Math.hypot(interest.x - x, interest.y - spot.y) < length * 0.7)) return;
      shoal
        .filter((fish) => !fish.interest && fish.bored < (strong ? 1.5 : 0.1))
        .map((fish) => ({ fish, far: Math.hypot(fish.spine[0][0] - spot.x, fish.spine[0][1] - spot.y), from: Math.atan2(fish.spine[0][1] - spot.y, fish.spine[0][0] - spot.x) }))
        .filter(({ fish, far }) => far < fish.length * (strong ? 6 : 4))
        .sort((a, b) => a.far - b.far)
        .filter(({ from }, i, all) => i === 0 || (i === 1 && Math.abs(wrap(from - all[0].from)) > 1.5))
        .forEach(({ fish, far }, i) => {
          fish.interest = { ...spot, wait: between(0.2, 0.7) + i * between(0.5, 1) + far / fish.length * 0.08, patience: strong ? 13 : 5, strong, reached: false };
        });
    },
    step: (seconds: number) => shoal.forEach((fish) => steer(fish, seconds)),
    /** Triangles for the whole shoal, how close to the surface each fish has come and where a glint is on it. */
    shape() {
      filled = 0;
      shoal.forEach(draw);
      return { mesh, moods: shoal.flatMap(({ near, glint }) => [near, glint]), scales: pond.unit < 0.9 ? 6 : 8 };
    },
  };
}

export type Shoal = ReturnType<ReturnType<typeof createMahseer>["shape"]>;
