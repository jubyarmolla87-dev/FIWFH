/**
 * Generates public/og-default.png (1200x630) from an inline SVG.
 * Run once after cloning, or whenever the brand changes:
 *   node scripts/generate-og.mjs
 *
 * English-only text is used deliberately: sharp's SVG renderer does not
 * reliably shape Bengali conjuncts, and a garbled social card is worse than
 * a clean English one.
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
      <stop offset="0%" stop-color="#12304A"/>
      <stop offset="60%" stop-color="#17415F"/>
      <stop offset="100%" stop-color="#0F766E"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <g opacity="0.10" stroke="#7DD3C8" fill="none" stroke-width="2">
    <circle cx="980" cy="150" r="230"/>
    <circle cx="980" cy="150" r="150"/>
    <ellipse cx="980" cy="150" rx="80" ry="230"/>
    <path d="M750 150h460M790 70h380M790 230h380"/>
  </g>
  <g transform="translate(80,90)">
    <circle cx="46" cy="46" r="44" fill="#0F766E" opacity="0.25"/>
    <circle cx="46" cy="46" r="44" fill="none" stroke="#7DD3C8" stroke-width="2"/>
    <ellipse cx="46" cy="46" rx="17" ry="44" fill="none" stroke="#7DD3C8" stroke-width="2"/>
    <path d="M2 46h88" stroke="#7DD3C8" stroke-width="2"/>
    <path d="M26 56l20-20 20 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="80" y="250" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="800" fill="#ffffff">FIWFH</text>
  <text x="80" y="316" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#BFE3DD">Free International Work Finding Helper</text>
  <text x="80" y="420" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="700" fill="#ffffff">Find overseas work.</text>
  <text x="80" y="478" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="700" fill="#7DD3C8">Free. Verified. In Bengali.</text>
  <text x="80" y="560" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#9DB4C7">Middle East &amp;nbsp;·&amp;nbsp; Europe &amp;nbsp;·&amp;nbsp; Asia</text>
  <rect x="0" y="612" width="1200" height="18" fill="#0F766E"/>
</svg>
`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out);
console.log(`Wrote ${out}`);
