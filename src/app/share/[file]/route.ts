import { join } from "node:path";
import { createCanvas, DOMMatrix, GlobalFonts, Path2D, type SKRSContext2D } from "@napi-rs/canvas";
import { notFound } from "next/navigation";
import { coverKolam } from "@/lib/cover-kolam";
import { bloom } from "@/lib/marigold";
import { calyx, fingers, hand, petals, stem, thumb } from "@/lib/offering-hand";
import { cards, height, width } from "@/lib/sharing";
import { hasPhotos } from "@/lib/site";
import { getPosts, type Post } from "@/lib/writing";

export const dynamic = "force-static";
export const dynamicParams = false;

function images() {
  const posts = getPosts();
  return [
    ...Object.entries(cards)
      .filter(([key]) => (key !== "photos" || hasPhotos) && (key !== "writing" || posts.length))
      .map(([key, title]) => ({ file: `${key}.png`, title, post: undefined })),
    ...posts.map((post) => ({ file: `post-${post.slug}.png`, title: post.title, post })),
  ];
}

export function generateStaticParams() {
  return images().map(({ file }) => ({ file }));
}

const paper = "#131210";
const ink = "#e6e3da";
const accent = "#f54e00";
const silhouette = "#77746c";

function offering(ctx: SKRSContext2D) {
  ctx.save();
  ctx.translate(624, 64);
  ctx.scale(1.31, 1.31);
  ctx.lineJoin = ctx.lineCap = "round";
  function paint(path: Path2D, color = silhouette, line = 5) {
    ctx.strokeStyle = paper;
    ctx.lineWidth = line;
    ctx.stroke(path);
    ctx.fillStyle = color;
    ctx.fill(path);
  }
  for (const { links } of fingers) {
    for (const link of links.toReversed()) paint(new Path2D(link));
  }
  paint(new Path2D(hand));
  const stalk = new Path2D(`M${stem.tail}C${stem.bend} ${stem.neck} ${stem.end}`);
  for (const [color, weight] of [[paper, 11], [silhouette, 5]] as const) {
    ctx.lineWidth = weight;
    ctx.strokeStyle = color;
    ctx.stroke(stalk);
  }
  paint(new Path2D(thumb));
  paint(new Path2D(calyx));
  for (const { matrix, shape } of bloom(1)) {
    const petal = new Path2D();
    petal.addPath(new Path2D(petals[shape]), new DOMMatrix(matrix));
    paint(petal, accent, 1.6);
  }
  ctx.restore();
}

const palettes = {
  marigold: ["#d3dfeb", "#1d2230", "#ffffff", "#b7cee8", "#f6d9b4", "#f8893f"],
  neel: ["#23285a", "#f4f1fa", "#efe9ff", "#4353ad", "#c48fd0", "#f98d9b"],
  mor: ["#06232d", "#eef8f4", "#e6fff4", "#0b3a78", "#2fa79a", "#d6f7d8"],
};

function kolam(ctx: SKRSContext2D, slug: string, post?: Post) {
  const { path, x, y, tilt, scale } = coverKolam(slug, true);
  const palette = post && palettes[post.cover];
  const light = ctx.createLinearGradient(0, 295, 0, height);
  if (palette) palette.slice(3).forEach((color, i) => light.addColorStop(i / 2, color));
  ctx.save();
  const placement = new DOMMatrix()
    .translate(width * x / 1000, 295 + width * y / 1000)
    .rotate(tilt)
    .scale(scale * width / 1000)
    .translate(-500, -500);
  const curve = new Path2D();
  curve.addPath(new Path2D(path), placement);
  if (palette) {
    ctx.fillStyle = light;
    ctx.fill(curve);
  }
  ctx.strokeStyle = palette?.[2] ?? accent;
  ctx.lineWidth = 2.5;
  ctx.stroke(curve);
  ctx.restore();
}

function headline(ctx: SKRSContext2D, title: string) {
  for (let size = 88; size >= 30; size -= 2) {
    ctx.font = `${size}px Geist, Devanagari`;
    ctx.letterSpacing = `${-size * 0.035}px`;
    const lines = [""];
    for (const word of title.split(/\s+/)) {
      const line = `${lines.at(-1)} ${word}`.trim();
      if (ctx.measureText(line).width > 1050 && lines.at(-1)) lines.push(word);
      else lines[lines.length - 1] = line;
    }
    if (size > 30 && (lines.length * size * 1.14 > 210 || lines.some((s) => ctx.measureText(s).width > 1050))) continue;
    lines.forEach((line, i) => ctx.fillText(line, 74, 98 + size * (0.9 + i * 1.14), 1050));
    break;
  }
}

GlobalFonts.registerFromPath(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf"), "Geist");
GlobalFonts.registerFromPath(join(process.cwd(), "public/fonts/NotoSansDevanagari-subset.woff2"), "Devanagari");

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const image = images().find((entry) => entry.file === file) ?? notFound();
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const [background, text] = image.post ? palettes[image.post.cover] : [paper, ink];
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = text;
  if (file === "home.png") {
    offering(ctx);
    ctx.font = "100px Geist";
    ctx.letterSpacing = "-4px";
    ctx.fillText(cards.home, 80, 344);
  } else {
    kolam(ctx, image.post?.slug ?? file, image.post);
    ctx.font = "32px Geist";
    ctx.letterSpacing = "-0.75px";
    ctx.fillText(cards.home, 76, 76);
    headline(ctx, image.title);
  }
  return new Response(new Uint8Array(await canvas.encode("png")), { headers: { "Content-Type": "image/png" } });
}
