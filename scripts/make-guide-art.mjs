/**
 * FIWFH — guide thumbnail generator.
 *
 * The guides are about documents, licences and safety, not about a place or a
 * person, so stock photography would be either misleading or decorative noise.
 * Instead every guide gets an original SVG illustration built from one shared
 * template: soft neutral background, an oversized outline motif, and a single
 * line icon. No third-party artwork, no licensing obligations.
 *
 * Usage:  node scripts/make-guide-art.mjs
 * Output: public/images/guides/<slug>.svg
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "images", "guides");

/** Palette kept to the site's brand accents. */
const C = {
  teal: "#0F766E",
  navy: "#12304A",
  amber: "#B45309",
  green: "#15803D",
  red: "#B91C1C",
  blue: "#1D4ED8",
};

const GUIDES = [
  {
    slug: "01-official-cost-check",
    accent: C.teal,
    icon: `
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
      <path d="M9 8h6M9 12h6M9 16h3" />`,
  },
  {
    slug: "02-bmet-registration",
    accent: C.navy,
    icon: `
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10.5" r="2" />
      <path d="M5.5 16c.4-1.8 1.6-2.6 3-2.6s2.6.8 3 2.6" />
      <path d="M14.5 10h4M14.5 13.5h4" />`,
  },
  {
    slug: "03-agency-licence-check",
    accent: C.green,
    icon: `
      <path d="M12 3l8 3v6c0 4.8-3.4 7.9-8 9-4.6-1.1-8-4.2-8-9V6l8-3z" />
      <path d="M8.5 12l2.6 2.6 4.4-5.2" />`,
  },
  {
    slug: "04-scam-signs",
    accent: C.red,
    icon: `
      <path d="M12 3.5l9 16H3l9-16z" />
      <path d="M12 9.5v5" />
      <circle cx="12" cy="17.4" r="0.9" fill="currentColor" stroke="none" />`,
  },
  {
    slug: "05-visa-types",
    accent: C.blue,
    icon: `
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="12" cy="10" r="3" />
      <path d="M9 16.5h6" />`,
  },
  {
    slug: "06-documents-checklist",
    accent: C.teal,
    icon: `
      <path d="M9 4h6v3H9z" />
      <path d="M7 5.5H5v15.5h14V5.5h-2" />
      <path d="M8 12.5l2.2 2.2L15 9.8" />
      <path d="M8 18h8" />`,
  },
  {
    slug: "07-ad-verification-checklist",
    accent: C.navy,
    icon: `
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.4 15.4L21 21" />
      <path d="M8 9.5h5M8 12.5h3.5" />`,
  },
  {
    slug: "08-legal-pathways",
    accent: C.green,
    icon: `
      <circle cx="6" cy="18" r="2.2" />
      <circle cx="18" cy="6" r="2.2" />
      <path d="M8.2 18h6.3a3.5 3.5 0 003.5-3.5V8.2" />
      <path d="M15.8 6H9.5A3.5 3.5 0 006 9.5v6.3" />`,
  },
  {
    slug: "09-predeparture-process",
    accent: C.blue,
    icon: `
      <path d="M21 3L3 10.2l7 2.8 2.8 7L21 3z" />
      <path d="M10 13l4.2-4.2" />`,
  },
  {
    slug: "10-if-cheated",
    accent: C.amber,
    icon: `
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M5.6 5.6l3.8 3.8M14.6 14.6l3.8 3.8M18.4 5.6l-3.8 3.8M9.4 14.6l-3.8 3.8" />`,
  },
  {
    /* Canada Job Bank: a document holding a globe, i.e. reading a foreign
       posting. Added in v1.8.0 with the Canada guide. */
    slug: "11-canada-jobbank",
    accent: C.navy,
    icon: `
      <path d="M14 3H6v18h12V7l-4-4z" />
      <path d="M14 3v4h4" />
      <circle cx="12" cy="14" r="3.4" />
      <path d="M8.6 14h6.8M12 10.6v6.8" />`,
  },
  {
    /* Malaysia work rules: a globe with meridians. Added 2026-12-15. */
    slug: "12-malaysia-work-rules",
    accent: C.teal,
    icon: `
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9z" />`,
  },
  {
    /* BOESL application: a government building with columns. Added 2026-12-15. */
    slug: "13-boesl-application",
    accent: C.navy,
    icon: `
      <path d="M4 20h16M5 20v-7M9.5 20v-7M14.5 20v-7M19 20v-7M3 13l9-6 9 6H3z" />`,
  },
  {
    /* Spotting a broker: a shield with a warning mark. Added 2026-12-15. */
    slug: "14-dalal-chena",
    accent: C.red,
    icon: `
      <path d="M12 3l8 3v6c0 4.8-3.4 7.9-8 9-4.6-1.1-8-4.2-8-9V6l8-3z" />
      <path d="M12 8.5v4.5" />
      <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" />`,
  },
  {
    /* Making a CV: a document with a person. Added 2026-12-15. */
    slug: "15-cv-banano",
    accent: C.blue,
    icon: `
      <path d="M14 3H6v18h12V7l-4-4z" />
      <path d="M14 3v4h4" />
      <circle cx="11" cy="11" r="1.8" />
      <path d="M8.2 16.5c.5-1.5 1.5-2.2 2.8-2.2s2.3.7 2.8 2.2M8 19h8" />`,
  },
  {
    /* Pre-departure cost notebook: a calculator. Added 2026-12-15. */
    slug: "16-predeparture-cost",
    accent: C.amber,
    icon: `
      <rect x="6" y="3" width="12" height="18" rx="2" />
      <path d="M9 7.5h6" />
      <path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" stroke-width="2.4" />`,
  },
];

function svg({ slug, accent, icon }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500" role="img" aria-labelledby="t-${slug}">
  <title id="t-${slug}">FIWFH guide illustration</title>
  <defs>
    <linearGradient id="bg-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FBFCFD" />
      <stop offset="1" stop-color="#E7EFF6" />
    </linearGradient>
    <linearGradient id="ink-${slug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${accent}" />
      <stop offset="1" stop-color="#12304A" />
    </linearGradient>
    <pattern id="dots-${slug}" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.6" cy="1.6" r="1.6" fill="#12304A" opacity="0.055" />
    </pattern>
    <filter id="soft-${slug}" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#12304A" flood-opacity="0.10" />
    </filter>
  </defs>

  <rect width="800" height="500" fill="url(#bg-${slug})" />
  <rect width="800" height="500" fill="url(#dots-${slug})" />

  <!-- oversized outline motif -->
  <circle cx="628" cy="96" r="152" fill="none" stroke="${accent}" stroke-width="1.5" opacity="0.2" />
  <circle cx="628" cy="96" r="100" fill="${accent}" opacity="0.07" />
  <path d="M0 424c126-62 236-62 358 0s250 60 442-8v84H0z" fill="${accent}" opacity="0.07" />

  <!-- the "page" tile that carries the icon -->
  <g filter="url(#soft-${slug})">
    <rect x="150" y="96" width="300" height="308" rx="34" transform="rotate(-5 300 250)" fill="#FFFFFF" />
  </g>
  <rect x="150" y="96" width="300" height="308" rx="34" transform="rotate(-5 300 250)" fill="none" stroke="${accent}" stroke-width="1.5" opacity="0.16" />

  <!-- abstract article lines: this is a guide, not a poster -->
  <g fill="#12304A" opacity="0.13">
    <rect x="520" y="286" width="196" height="12" rx="6" />
    <rect x="520" y="316" width="164" height="12" rx="6" />
    <rect x="520" y="346" width="180" height="12" rx="6" />
  </g>
  <rect x="520" y="246" width="86" height="12" rx="6" fill="${accent}" opacity="0.55" />

  <!-- icon -->
  <g transform="translate(300 250) scale(11.5) translate(-12 -12)" fill="none"
     stroke="url(#ink-${slug})" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
    ${icon.trim()}
  </g>
</svg>
`;
}

await mkdir(OUT, { recursive: true });
for (const guide of GUIDES) {
  await writeFile(path.join(OUT, `${guide.slug}.svg`), svg(guide), "utf8");
  console.log(`  guides/${guide.slug}.svg`);
}
console.log(`\nDone. ${GUIDES.length} guide illustrations written.`);
