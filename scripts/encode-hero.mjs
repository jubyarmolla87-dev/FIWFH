/**
 * Encode the homepage hero image variants.
 *
 * The hero is the one photograph on the site that is not fetched from a public
 * source: it is a custom illustration supplied by the project owner. This is
 * the only script that writes `public/images/hero/*.webp`.
 *
 * Source of truth: `docs/new images/new hero image.png`. Only the clean right
 * side of that image is used (the left side contained AI-gibberish text and a
 * watermark). `scripts/make-new-brand.mjs` uses the identical crop for the
 * 480/640/886 variants; keeping the crop in sync is what stops a stale
 * landmark-collage file from reappearing on small screens.
 *
 * Usage: node scripts/encode-hero.mjs
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(ROOT, "docs", "new images", "new hero image.png");
const OUT_DIR = path.join(ROOT, "public", "images", "hero");

/** Same crop boundary as make-new-brand.mjs: everything left of x=780 is the
    branded/composite area, everything right of it is the clean photograph. */
const HERO_CROP_LEFT = 780;
const WIDTHS = [320, 480, 640, 886];
const QUALITY = 80;
/** Versioned names defeat stale CDN/browser copies of the old landmark asset. */
const PREFIX = 'hero-v2';

const meta = await sharp(SOURCE).metadata();
if (!meta.width || !meta.height) throw new Error("Could not read hero source dimensions");

const left = Math.min(HERO_CROP_LEFT, meta.width - 320);
const crop = { left, top: 0, width: meta.width - left, height: meta.height };
const base = () => sharp(SOURCE).extract(crop);

await mkdir(OUT_DIR, { recursive: true });
console.log(`source: ${path.relative(ROOT, SOURCE)} (${meta.width}x${meta.height})`);
console.log(`clean crop: x=${left}, ${crop.width}x${crop.height}`);

for (const width of WIDTHS) {
  const file = path.join(OUT_DIR, `${PREFIX}-${width}.webp`);
  const info = await base()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5 })
    .toFile(file);
  console.log(`  ${PREFIX}-${width}.webp  ${info.width}x${info.height}  ${info.size} bytes`);
}

/* Fallback file used when no srcset is supported. */
const fallback = path.join(OUT_DIR, `${PREFIX}.webp`);
const info = await base()
  .resize({ width: 886, withoutEnlargement: true })
  .webp({ quality: QUALITY, effort: 5 })
  .toFile(fallback);
console.log(`  hero.webp          ${info.width}x${info.height}  ${info.size} bytes`);
