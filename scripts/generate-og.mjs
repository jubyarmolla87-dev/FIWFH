/**
 * Generates public/og-default.png (1200x630) from an inline SVG.
 * Run once after cloning, or whenever the brand changes:
 *   node scripts/generate-og.mjs
 *
 * English-only text is used deliberately: sharp's SVG renderer does not
 * reliably shape Bengali conjuncts, and a garbled social card is worse than
 * a clean English one.
 *
 * v1.8.0 palette: deep navy #0B1B33, orange #F97316, off-white text. The mark
 * is the same globe-and-arrow geometry as `public/brand/fiwfh-mark.svg`.
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, 'public', 'og-default.png');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0B1B33"/>
      <stop offset="70%" stop-color="#102A4A"/>
      <stop offset="100%" stop-color="#173B63"/>
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F97316" stop-opacity="0"/>
      <stop offset="100%" stop-color="#F97316"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>

  <g opacity="0.14" stroke="#FFFFFF" fill="none" stroke-width="1.5">
    <circle cx="1010" cy="170" r="250"/>
    <circle cx="1010" cy="170" r="160"/>
    <ellipse cx="1010" cy="170" rx="88" ry="250"/>
    <path d="M760 170h500M795 80h430M795 260h430"/>
  </g>

  <g transform="translate(80,72)">
    <rect width="96" height="96" rx="24" fill="#0B1B33" stroke="#24456B" stroke-width="1.5"/>
    <g fill="none" stroke="#FFFFFF" stroke-linecap="round">
      <circle cx="46" cy="52" r="21" stroke-width="3.2" stroke-opacity="0.94"/>
      <ellipse cx="46" cy="52" rx="9" ry="21" stroke-width="2.2" stroke-opacity="0.5"/>
      <path d="M25 46h42M25 58h42" stroke-width="2.2" stroke-opacity="0.5"/>
    </g>
    <g fill="none" stroke="#F97316" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M27 70c17-3 27-14 35-31"/>
      <path d="M50 40l13-3 3 13"/>
    </g>
  </g>

  <text x="200" y="146" font-family="Segoe UI, Arial, sans-serif" font-size="62" font-weight="800" letter-spacing="2" fill="#FFFFFF">FIWFH</text>
  <text x="80" y="268" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="800" fill="#FFFFFF">Find overseas work.</text>
  <text x="80" y="344" font-family="Segoe UI, Arial, sans-serif" font-size="64" font-weight="800" fill="#FDBA74">Check the evidence first.</text>
  <text x="80" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#C7D6E6">Salaries, requirements and application routes — with sources.</text>
  <text x="80" y="470" font-family="Segoe UI, Arial, sans-serif" font-size="30" fill="#C7D6E6">Free for job seekers. No agency fees. Bengali, English and mixed.</text>
  <text x="80" y="548" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#8FA9C4">Middle East · Europe · Asia · North America · Oceania · Africa · Latin America</text>

  <rect x="0" y="612" width="1200" height="18" fill="#F97316"/>
</svg>
`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log(`Wrote ${out}`);
