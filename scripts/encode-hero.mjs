/**
 * Encode the homepage hero image.
 *
 * The hero is the one photograph on the site that is not fetched from a public
 * source: it is a custom AI-generated composite supplied by the project owner.
 * `scripts/fetch-images.mjs` therefore deliberately does not manage it, and this
 * script is the only thing that writes `public/images/hero/*.webp`.
 *
 * Source of truth: assets/source/hero-ai-original.jpg (1671 x 941, JPEG).
 * Never upscale: 1671px is the widest output, because the source is 1671px and
 * a larger file would only add weight, not detail.
 *
 * Usage: node scripts/encode-hero.mjs
 */
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "assets", "source", "hero-ai-original.jpg");
const OUT_DIR = path.join(ROOT, "public", "images", "hero");

/** Widest first is not needed; sharp is fast either way. 1671 is the cap. */
const WIDTHS = [640, 960, 1280, 1671];
const QUALITY = 80;

const source = await stat(SOURCE);
const meta = await sharp(SOURCE).metadata();
if (!meta.width || !meta.height) throw new Error("Could not read hero source dimensions");

const maxWidth = Math.min(meta.width, 1671);
const widths = WIDTHS.filter((w) => w <= maxWidth);

await mkdir(OUT_DIR, { recursive: true });

console.log(`source: ${path.relative(ROOT, SOURCE)} (${source.size} bytes, ${meta.width}x${meta.height})`);

for (const width of widths) {
  const file = path.join(OUT_DIR, `hero-${width}.webp`);
  const info = await sharp(SOURCE)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5 })
    .toFile(file);
  console.log(`  hero-${width}.webp  ${info.width}x${info.height}  ${info.size} bytes`);
}

/* Fallback file used by photoSrc() when no srcset is supported. */
const fallback = path.join(OUT_DIR, "hero.webp");
const info = await sharp(SOURCE)
  .resize({ width: maxWidth, withoutEnlargement: true })
  .webp({ quality: QUALITY, effort: 5 })
  .toFile(fallback);
console.log(`  hero.webp          ${info.width}x${info.height}  ${info.size} bytes`);
