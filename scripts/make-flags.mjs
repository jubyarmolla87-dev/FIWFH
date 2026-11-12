/**
 * Generates the SVG flags used by country pages.
 *
 * The original 14 countries use PNG files downloaded from a free source
 * (recorded in docs/IMAGE_ASSET_SOURCES.md). Adding 23 more countries that way
 * would mean 23 downloads and 23 more licence entries. Flags are simple
 * geometry, so the new ones are drawn here instead: public-domain designs, no
 * third-party artwork, a few hundred bytes each, and sharp on any screen.
 *
 * Usage: node scripts/make-flags.mjs
 * Output: public/images/flags/<code>.svg (plus _generic.svg fallback)
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'public', 'images', 'flags');
const W = 60;
const H = 40;

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
  body +
  '</svg>\n';

const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

/** Three vertical bands (hoist, middle, fly). */
const vbands = (a, b, c) => rect(0, 0, 20, 40, a) + rect(20, 0, 20, 40, b) + rect(40, 0, 20, 40, c);

/** Three horizontal bands (top, middle, bottom). */
const hbands = (a, b, c) =>
  rect(0, 0, 60, 13.333, a) + rect(0, 13.333, 60, 13.334, b) + rect(0, 26.667, 60, 13.333, c);

/** Horizontal stripes of equal height. */
const stripes = (...colours) =>
  colours
    .map((fill, i) => rect(0, (i * H) / colours.length, W, H / colours.length + 0.02, fill))
    .join('');

/** Five-pointed star. `rot` -90 puts a point at the top. */
function star(cx, cy, radius, fill, rot = -90) {
  const inner = radius * 0.382;
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = ((rot + i * 36) * Math.PI) / 180;
    const r = i % 2 === 0 ? radius : inner;
    points.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `<path d="M${points.join('L')}Z" fill="${fill}"/>`;
}

/** Crescent facing the fly side: a light disc with a field-coloured disc on top. */
const crescent = (cx, cy, r, fill, bg, bite = 0.8) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` +
  `<circle cx="${cx + r * (1 - bite) + r * 0.22}" cy="${cy}" r="${r * bite}" fill="${bg}"/>`;

const flags = {
  /* ------------------------------------------------------------- Europe */
  it: vbands('#009246', '#ffffff', '#CE2B37'),  fr: vbands('#002395', '#ffffff', '#ED2939'),
  ie: vbands('#169B62', '#ffffff', '#FF883E'),
  be: vbands('#000000', '#FDDA24', '#EF3340'),
  nl: hbands('#AE1C28', '#ffffff', '#21468B'),
  at: hbands('#ED2939', '#ffffff', '#ED2939'),
  hu: hbands('#CD2A3E', '#ffffff', '#436F4D'),
  lt: hbands('#FDB913', '#006A44', '#C1272D'),
  lv: rect(0, 0, 60, 16, '#9E3039') + rect(0, 16, 60, 8, '#ffffff') + rect(0, 24, 60, 16, '#9E3039'),
  cz:
    rect(0, 0, 60, 20, '#ffffff') +
    rect(0, 20, 60, 20, '#D7141A') +
    '<path d="M0 0 26 20 0 40Z" fill="#11457E"/>',
  se: rect(0, 0, 60, 40, '#006AA7') + rect(18, 0, 8, 40, '#FECC02') + rect(0, 16, 60, 8, '#FECC02'),
  dk: rect(0, 0, 60, 40, '#C8102E') + rect(20, 0, 7, 40, '#ffffff') + rect(0, 16.5, 60, 7, '#ffffff'),
  no:
    rect(0, 0, 60, 40, '#BA0C2F') +
    rect(16, 0, 10, 40, '#ffffff') +
    rect(0, 15, 60, 10, '#ffffff') +
    rect(18.5, 0, 5, 40, '#00205B') +
    rect(0, 17.5, 60, 5, '#00205B'),
  fi:
    rect(0, 0, 60, 40, '#ffffff') +
    rect(17, 0, 9, 40, '#002F6C') +
    rect(0, 15.5, 60, 9, '#002F6C'),
  ch:
    rect(0, 0, 60, 40, '#D52B1E') + rect(27, 7.5, 6, 25, '#ffffff') + rect(11.25, 17, 37.5, 6, '#ffffff'),
  gr:
    stripes('#0D5EAF', '#ffffff', '#0D5EAF', '#ffffff', '#0D5EAF', '#ffffff', '#0D5EAF', '#ffffff', '#0D5EAF') +
    rect(0, 0, 22.222, 22.222, '#0D5EAF') +
    rect(8.889, 0, 4.444, 22.222, '#ffffff') +
    rect(0, 8.889, 22.222, 4.444, '#ffffff'),

  /* --------------------------------------------------------------- Asia */
  tr:
    rect(0, 0, 60, 40, '#E30A17') +
    crescent(23, 20, 8, '#ffffff', '#E30A17', 0.8) +
    star(34, 20, 4.6, '#ffffff', 0),
  vn: rect(0, 0, 60, 40, '#DA251D') + star(30, 20, 8.5, '#FFDE00'),
  id: rect(0, 0, 60, 20, '#CE1126') + rect(0, 20, 60, 20, '#ffffff'),
  th: stripes('#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'),
  cn:
    rect(0, 0, 60, 40, '#DE2910') +
    star(12, 12, 7, '#FFDE00') +
    star(25, 5, 2.6, '#FFDE00') +
    star(29.5, 10.5, 2.6, '#FFDE00') +
    star(29.5, 17, 2.6, '#FFDE00') +
    star(25, 22.5, 2.6, '#FFDE00'),
  ge:
    rect(0, 0, 60, 40, '#ffffff') +
    rect(26, 0, 8, 40, '#FF0000') +
    rect(0, 16, 60, 8, '#FF0000') +
    rect(12.6, 6, 3, 8.5, '#FF0000') +
    rect(9.85, 8.75, 8.5, 3, '#FF0000') +
    rect(44.4, 6, 3, 8.5, '#FF0000') +
    rect(41.65, 8.75, 8.5, 3, '#FF0000') +
    rect(12.6, 25.5, 3, 8.5, '#FF0000') +
    rect(9.85, 28.25, 8.5, 3, '#FF0000') +
    rect(44.4, 25.5, 3, 8.5, '#FF0000') +
    rect(41.65, 28.25, 8.5, 3, '#FF0000'),
  mv:
    rect(0, 0, 60, 40, '#D21034') +
    rect(12, 9, 36, 22, '#007E3A') +
    crescent(28.5, 20, 7, '#ffffff', '#007E3A', 0.82),

  /* Not a destination country: Bangladesh is where the reader is, and the
     Bengali row in the header language drawer shows this flag. */
  bd: rect(0, 0, 60, 40, '#006A4E') + '<circle cx="27" cy="20" r="8.5" fill="#F42A41"/>',
};

/* A neutral mark for a country code that has no artwork yet, so a missing file
   can never reach the HTML as a broken image. */
const generic =
  rect(0, 0, 60, 40, '#12304A') +
  '<circle cx="30" cy="20" r="12" fill="none" stroke="#7DD3C8" stroke-width="1.6" opacity="0.9"/>' +
  '<ellipse cx="30" cy="20" rx="5" ry="12" fill="none" stroke="#7DD3C8" stroke-width="1.2" opacity="0.6"/>' +
  '<path d="M18 20h24" stroke="#7DD3C8" stroke-width="1.2" opacity="0.6"/>';

mkdirSync(OUT, { recursive: true });

const written = [];
for (const [code, body] of Object.entries({ ...flags, _generic: generic })) {
  const file = path.join(OUT, `${code}.svg`);
  writeFileSync(file, svg(body), 'utf8');
  written.push(`${code}.svg`);
}

console.log(`Wrote ${written.length} SVG flags to public/images/flags/`);
console.log(written.join(' '));