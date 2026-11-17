/**
 * v3.3.0 brand + hero asset pipeline.
 *
 * Sources (owner-supplied, inspected, NOT regenerated):
 *   docs/new images/new logo.png       2172x724, no alpha — white background
 *   docs/new images/new hero image.png 1672x940, no alpha — left ~47% carries
 *                                      AI gibberish text, a fake logo and fake
 *                                      buttons that must never reach the site
 *
 * Logo outputs (all transparent, trimmed):
 *   public/brand/fiwfh-logo.png        header lockup: mark + divider + wordmark
 *                                      + sub-line; the gradient ribbon is cut
 *                                      away (the header renders that line as
 *                                      real translated text beside the logo)
 *   public/brand/fiwfh-logo-dark.png   same geometry, navy ink remapped light
 *   public/brand/fiwfh-logo-full.png   full banner incl. ribbon (OG/footer)
 *   public/brand/fiwfh-logo-full-dark.png
 *   public/brand/fiwfh-mark.png        globe mark only (reference/preview)
 *   public/brand/fiwfh-wordmark.png    wordmark + sub-line only (reference)
 *
 * The white background is removed by flood fill from the borders only, so the
 * white grid lines INSIDE the globe survive. Dark theme re-inks the navy
 * lettering/plane to a light tone; blues, orange and white stay untouched.
 *
 * Hero output (crop, not inpainting — image credits are unavailable):
 *   public/images/hero/hero-640.webp   the clean right side: the man, airport,
 *   public/images/hero/hero-886.webp   plane, tower and Departures sign; every
 *                                      trace of embedded text is cropped out
 *
 * Previews for human review land in .cache/preview-brand-*.png.
 * Run with: node scripts/make-new-brand.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const brandDir = path.join(root, 'public', 'brand');
const heroDir = path.join(root, 'public', 'images', 'hero');
const cacheDir = path.join(root, '.cache');
await mkdir(brandDir, { recursive: true });
await mkdir(heroDir, { recursive: true });
await mkdir(cacheDir, { recursive: true });

/* ------------------------------------------------------------ logo source */

const logoPath = path.join(root, 'docs', 'new images', 'new logo.png');
const { data: raw, info } = await sharp(logoPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const CH = info.channels;

const idx = (x, y) => (y * W + x) * CH;
const isWhiteish = (i) => raw[i] >= 238 && raw[i + 1] >= 238 && raw[i + 2] >= 238;

/* Flood fill: every near-white pixel connected to a border pixel becomes
   transparent. Interior whites (globe grid, letter counters) are unreachable
   from the border, so they are preserved. */
{
  const stack = [];
  const visited = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) {
    stack.push(x, 0, x, H - 1);
  }
  for (let y = 1; y < H - 1; y++) {
    stack.push(0, y, W - 1, y);
  }
  while (stack.length) {
    const y = stack.pop();
    const x = stack.pop();
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const p = y * W + x;
    if (visited[p]) continue;
    visited[p] = 1;
    const i = idx(x, y);
    if (!isWhiteish(i)) continue;
    raw[i + 3] = 0;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
}

/* Content bounding box (alpha > 0). */
function bbox(buf) {
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (buf[idx(x, y) + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY };
}

/* The thin navy rule between the mark and the wordmark. */
function findDivider() {
  const from = Math.floor(W * 0.2);
  const to = Math.floor(W * 0.42);
  let best = -1;
  let bestCount = 0;
  for (let x = from; x < to; x++) {
    let count = 0;
    for (let y = 0; y < H; y++) {
      const i = idx(x, y);
      if (raw[i + 3] > 0 && raw[i] < 90 && raw[i + 1] < 110 && raw[i + 2] < 160) count++;
    }
    if (count > bestCount) {
      bestCount = count;
      best = x;
    }
  }
  return bestCount > H * 0.35 ? best : -1;
}

/* The gradient ribbon (blue -> purple) sits under the wordmark on the right
   side. It is a solid block: its rows are ~100% saturated colour spanning the
   whole band width. Wordmark rows also contain colour (the bright-blue H), but
   only a fraction of the row, so a strict 0.85 ratio separates them. */
function findRibbon(dividerX) {
  const fromX = dividerX + 4;
  const rows = [];
  for (let y = 0; y < H; y++) {
    let colored = 0;
    let total = 0;
    let minX = -1;
    for (let x = fromX; x < W; x++) {
      const i = idx(x, y);
      if (raw[i + 3] === 0) continue;
      total++;
      const r = raw[i];
      const g = raw[i + 1];
      const b = raw[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max - min > 50 && max > 120 && r < 200) {
        colored++;
        if (minX < 0) minX = x;
      }
    }
    if (total > 800 && colored > total * 0.85) rows.push({ y, minX });
  }
  if (rows.length < 40) return null;
  const top = rows[0].y;
  const bottom = rows[rows.length - 1].y;
  const startX = Math.min(...rows.map((r) => r.minX));
  /* The ribbon's left tail curls toward the globe and can sit left of the
     divider, where the strict scan above never looked. Walk each band row
     leftwards from the divider while the pixels stay coloured: the walk stops
     at the white gap between the tail and the globe. */
  let tailLeft = startX;
  const isColored = (x, y) => {
    const i = idx(x, y);
    if (raw[i + 3] === 0) return false;
    const r = raw[i];
    const g = raw[i + 1];
    const b = raw[i + 2];
    return Math.max(r, g, b) - Math.min(r, g, b) > 50;
  };
  for (const { y } of rows) {
    let x = dividerX - 1;
    /* Cap the run: if the tail ever touches the globe, the walk would run
       through the whole globe, and clearing from there would destroy it. A
       tail longer than this is such a touch, so the row keeps the strict
       bound instead. */
    const cap = 260;
    let start = dividerX;
    while (x > dividerX - cap && x > 0 && isColored(x, y)) x--;
    if (x <= dividerX - cap) continue;
    start = x + 1;
    tailLeft = Math.min(tailLeft, start);
  }
  return { top, bottom, startX, tailLeft };
}

const dividerX = findDivider();
if (dividerX < 0) throw new Error('could not locate the mark/wordmark divider');
const ribbon = findRibbon(dividerX);
if (!ribbon) throw new Error('could not locate the ribbon band');
console.log(`divider at x=${dividerX}, ribbon rows ${ribbon.top}-${ribbon.bottom}`);

/* Clear the ribbon only from its own left edge — the globe can reach close to
   it, and full-row clearing would nick it. */
const ribbonCopy = Buffer.from(raw);
const ribbonFromX = Math.max(0, Math.min(ribbon.tailLeft, ribbon.startX) - 6);
for (let y = Math.max(0, ribbon.top - 3); y <= Math.min(H - 1, ribbon.bottom + 3); y++) {
  for (let x = ribbonFromX; x < W; x++) {
    ribbonCopy[idx(x, y) + 3] = 0;
  }
}

/* Trim helper: crop to alpha bounding box. */
async function saveTrimmed(buf, file) {
  const box = bbox(buf);
  if (box.maxX < 0) throw new Error(`empty buffer for ${path.basename(file)}`);
  const img = sharp(buf, { raw: { width: W, height: H, channels: CH } }).extract({
    left: box.minX,
    top: box.minY,
    width: box.maxX - box.minX + 1,
    height: box.maxY - box.minY + 1,
  });
  await img.png().toFile(file);
  return box;
}

/* Dark re-inking. Everything right of the divider is wordmark ink (letters,
   sub-line) — it is recoloured uniformly, which also removes the blue halo
   that a per-pixel navy test leaves on antialiased edges. The mark keeps its
   colours; only the navy plane/divider there is lifted to the same light ink. */
function reinkInk(source) {
  const out = Buffer.from(source);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = idx(x, y);
      if (out[i + 3] === 0) continue;
      if (x >= dividerX - 2) {
        out[i] = 214;
        out[i + 1] = 230;
        out[i + 2] = 247;
        continue;
      }
      const r = out[i];
      const g = out[i + 1];
      const b = out[i + 2];
      if (r < 75 && g < 100 && b < 175 && b >= g && g >= r) {
        out[i] = 214;
        out[i + 1] = 230;
        out[i + 2] = 247;
      }
    }
  }
  return out;
}

const boxHeader = await saveTrimmed(ribbonCopy, path.join(brandDir, 'fiwfh-logo.png'));
await saveTrimmed(reinkInk(ribbonCopy), path.join(brandDir, 'fiwfh-logo-dark.png'));

/* Full banner keeps the ribbon. */
await saveTrimmed(Buffer.from(raw), path.join(brandDir, 'fiwfh-logo-full.png'));
await saveTrimmed(reinkInk(raw), path.join(brandDir, 'fiwfh-logo-full-dark.png'));

/* Mark-only and wordmark-only crops (reference assets / compact uses). */
{
  const mark = Buffer.from(raw);
  for (let y = 0; y < H; y++) {
    for (let x = dividerX - 4; x < W; x++) mark[idx(x, y) + 3] = 0;
  }
  /* The ribbon's tail curls back under the divider, so the band is cleared on
     the mark side too. */
  for (let y = Math.max(0, ribbon.top - 3); y <= Math.min(H - 1, ribbon.bottom + 3); y++) {
    for (let x = ribbonFromX; x < W; x++) mark[idx(x, y) + 3] = 0;
  }
  await saveTrimmed(mark, path.join(brandDir, 'fiwfh-mark.png'));

  const word = Buffer.from(raw);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < dividerX + 4; x++) word[idx(x, y) + 3] = 0;
    if (y > ribbon.top - 6) {
      for (let x = ribbonFromX; x < W; x++) word[idx(x, y) + 3] = 0;
    }
  }
  await saveTrimmed(word, path.join(brandDir, 'fiwfh-wordmark.png'));
}

/* -------------------------------------------------------------- hero crop */

/* The gibberish headline, paragraph, fake logo and fake buttons all live left
   of x=780; the blue swoosh touches x<430. Everything right of x=780 is the
   clean photograph (man, backpack, plane, tower, terminal, Departures sign). */
const HERO_CROP_LEFT = 780;
const heroMeta = await sharp(path.join(root, 'docs', 'new images', 'new hero image.png')).metadata();
const heroLeft = Math.min(HERO_CROP_LEFT, heroMeta.width - 320);
const heroWidth = heroMeta.width - heroLeft;
const heroHeight = heroMeta.height;
const heroBase = sharp(path.join(root, 'docs', 'new images', 'new hero image.png')).extract({
  left: heroLeft,
  top: 0,
  width: heroWidth,
  height: heroHeight,
});
await heroBase.clone().resize(886).webp({ quality: 82 }).toFile(path.join(heroDir, 'hero-v2-886.webp'));
await heroBase.clone().resize(640).webp({ quality: 82 }).toFile(path.join(heroDir, 'hero-v2-640.webp'));
await heroBase.clone().resize(480).webp({ quality: 80 }).toFile(path.join(heroDir, 'hero-v2-480.webp'));
const heroFull = await sharp(path.join(heroDir, 'hero-v2-886.webp')).metadata();
console.log(`hero crop ${heroWidth}x${heroHeight} -> webp v2 480/640/886 (886 file is ${heroFull.width}x${heroFull.height})`);

/* ------------------------------------------------------------ previews */

async function preview(src, file, background, width = 900) {
  const meta = await sharp(src).metadata();
  await sharp(src)
    .resize({ width })
    .flatten({ background })
    .png()
    .toFile(path.join(cacheDir, file));
  console.log(`preview ${file} (source ${meta.width}x${meta.height})`);
}

await preview(path.join(brandDir, 'fiwfh-logo.png'), 'preview-brand-header-light.png', '#eaf2fa');
await preview(path.join(brandDir, 'fiwfh-logo-dark.png'), 'preview-brand-header-dark.png', '#0b2145');
await preview(path.join(brandDir, 'fiwfh-logo-full.png'), 'preview-brand-full-light.png', '#ffffff');
await preview(path.join(brandDir, 'fiwfh-logo-full-dark.png'), 'preview-brand-full-dark.png', '#0b2145');
await preview(path.join(brandDir, 'fiwfh-mark.png'), 'preview-brand-mark.png', '#eaf2fa', 320);
await preview(path.join(heroDir, 'hero-v2-886.webp'), 'preview-hero-crop.png', '#eaf2fa', 620);

await writeFile(
  path.join(cacheDir, 'brand-report.txt'),
  [
    `source logo: ${W}x${H}`,
    `divider x: ${dividerX}`,
    `ribbon rows: ${ribbon.top}-${ribbon.bottom}`,
    `header lockup bbox: ${JSON.stringify(boxHeader)}`,
    `hero crop: left=${heroLeft} -> ${heroWidth}x${heroHeight}`,
  ].join('\n') + '\n',
  'utf8',
);
console.log('done');
