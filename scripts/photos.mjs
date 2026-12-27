import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const root = path.join(import.meta.dirname, "..");
const originals = path.join(root, "photos");
const published = path.join(root, "public/photos");
const listFile = path.join(root, "src/lib/photos.json");
const sizes = { small: 1400, large: 2600 };

const isPhoto = (file) => /\.(jpe?g|png|tiff?|webp|hei[cf])$/i.test(file);
const slug = (file) =>
  path.parse(file).name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function readable(file, scratch) {
  const source = path.join(originals, file);
  if (!/\.hei[cf]$/i.test(file)) return source;
  const converted = path.join(scratch, `${slug(file)}.tiff`);
  await promisify(execFile)("sips", ["-s", "format", "tiff", source, "--out", converted]);
  return converted;
}

async function publish(source, name) {
  let dimensions;
  for (const [size, edge] of Object.entries(sizes)) {
    const { data, info } = await sharp(source)
      .autoOrient()
      .resize({ width: edge, height: edge, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer({ resolveWithObject: true });
    const { exif, xmp, iptc } = await sharp(data).metadata();
    if (exif || xmp || iptc) throw new Error(`${name} still carries camera data, so it was not published`);
    await writeFile(path.join(published, `${name}-${size}.webp`), data);
    dimensions = { width: info.width, height: info.height };
  }
  return dimensions;
}

const files = (await readdir(originals)).filter(isPhoto).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
const names = files.map(slug);
const clash = names.find((name, i) => !name || names.indexOf(name) !== i);
if (clash !== undefined) throw new Error(`two photos would both be called "${clash}". Rename one of them.`);

let list = JSON.parse(await readFile(listFile, "utf8"));
if (files.length) list = list.filter(({ name }) => !name.startsWith("placeholder-"));

await mkdir(published, { recursive: true });
const scratch = await mkdtemp(path.join(tmpdir(), "photos-"));
try {
  for (const [i, file] of files.entries()) {
    const name = names[i];
    const dimensions = await publish(await readable(file, scratch), name);
    const entry = list.find((photo) => photo.name === name);
    if (entry) Object.assign(entry, dimensions);
    else list.push({ name, ...dimensions, caption: "", alt: "" });
  }
} finally {
  await rm(scratch, { recursive: true });
}

const kept = new Set(list.flatMap(({ name }) => Object.keys(sizes).map((size) => `${name}-${size}.webp`)));
for (const file of await readdir(published)) {
  if (!kept.has(file)) await rm(path.join(published, file));
}
await writeFile(listFile, `${JSON.stringify(list, null, 2)}\n`);

console.log(`${files.length} published, ${list.length} on the page.`);
const undescribed = list.filter(({ alt }) => !alt).map(({ name }) => name);
if (undescribed.length) console.log(`Add alt text in src/lib/photos.json for: ${undescribed.join(", ")}`);
