type Point = [number, number];

const samples = 1360;
const radius = 492;

function snake(order: number): Point[] {
  let rule = "F+XF+F+XF";
  for (let i = 0; i < order; i++) rule = rule.replaceAll("X", "XF-F-F+XF+F+XF-F-F+X");
  const corners: Point[] = [];
  let x = 0, y = 0, dx = 1, dy = 0;
  for (const symbol of rule) {
    if (symbol === "F") {
      corners.push([x, y]);
      x += dx;
      y += dy;
    } else if (symbol === "+") [dx, dy] = [-dy, dx];
    else if (symbol === "-") [dx, dy] = [dy, -dx];
  }

  const n = corners.length;
  const center = 2 ** order - .5;
  const scale = radius / center;
  const bottom = (5 * n + 4) / 8;
  return Array.from({ length: samples }, (_, i) => {
    const u = bottom + i * n / samples;
    const k = Math.floor(u);
    const t = u - k;
    const a = corners[(k + n - 1) % n];
    const b = corners[k % n];
    const c = corners[(k + 1) % n];
    const round = (axis: number) => 500 + scale * (
      b[axis] - center + ((a[axis] - b[axis]) * (1 - t) ** 2 + (c[axis] - b[axis]) * t ** 2) / 2
    );
    return [round(0), round(1)];
  });
}

const circle: Point[] = Array.from({ length: samples }, (_, i) => {
  const angle = 2 * Math.PI * i / samples;
  return [500 - radius * Math.sin(angle), 500 + radius * Math.cos(angle)];
});
const stages = [circle, snake(1), snake(2), snake(3)];

function arc(t: number) {
  if (t < .0001) return `M${500 - radius} 500H${500 + radius}`;
  const half = Math.PI * t;
  const r = radius / Math.sin(Math.min(half, Math.PI / 2));
  const x = r * Math.sin(half);
  const y = 500 + r * (1 - Math.cos(half)) / 2;
  return `M${500 - x} ${y}A${r} ${r} 0 ${t > .5 ? 1 : 0} 1 ${500 + x} ${y}`;
}

export function kolamPath(progress: number) {
  const position = Math.min(1, Math.max(0, progress)) * stages.length;
  const step = Math.min(Math.floor(position), stages.length - 1);
  const fraction = position - step;
  const t = fraction * fraction * (3 - 2 * fraction);
  if (step === 0) return arc(t);
  const from = stages[step - 1];
  const to = stages[step];
  let path = "M";
  for (let i = 0; i < samples; i++) {
    const x = from[i][0] + t * (to[i][0] - from[i][0]);
    const y = from[i][1] + t * (to[i][1] - from[i][1]);
    path += `${x.toFixed(2)} ${y.toFixed(2)} `;
  }
  return path + "Z";
}
