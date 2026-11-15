/**
 * Brand asset generator.
 *
 * `public/brand/fiwfh-mark.svg` is the single source of truth for the approved
 * v1.8.0 logo concept (navy tile + globe + orange rising arrow). This script derives
 * everything else from it so the favicon and the PNG icons can never drift:
 *
 *   public/favicon.svg              the mark, minus the explanatory comments
 *   public/favicon-32.png           32 px PNG for browsers without SVG icons
 *   public/apple-touch-icon.png     180 px, opaque for iOS home screens
 *   public/brand/fiwfh-mark-512.png 512 px, used by the web manifest
 *   public/brand/fiwfh-mark-192.png 192 px, used by the web manifest
 *   public/site.webmanifest         name, colours and the two manifest icons
 *
 * Run with `npm run brand` after editing the SVG. The outputs are committed so
 * the build never needs sharp.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const publicDir = path.join(root, 'public');
const brandDir = path.join(publicDir, 'brand');
const source = await readFile(path.join(brandDir, 'fiwfh-mark.svg'), 'utf8');

/** Strip the authoring comments; keep the geometry byte-for-byte. */
const clean = source
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\n\s*\n/g, '\n')
  .trim();

const renderAt = (size) => {
  const sized = clean.replace('width="48" height="48"', `width="${size}" height="${size}"`);
  return sharp(Buffer.from(sized), { density: 384 }).resize(size, size).png();
};

await writeFile(path.join(publicDir, 'favicon.svg'), clean + '\n', 'utf8');

await renderAt(32).toFile(path.join(publicDir, 'favicon-32.png'));
/* iOS composites transparency onto black, so the touch icon gets the mark's
   own navy tile colour as a background instead of a see-through square. */
await renderAt(180)
  .flatten({ background: '#0B1B33' })
  .toFile(path.join(publicDir, 'apple-touch-icon.png'));
await renderAt(192).toFile(path.join(brandDir, 'fiwfh-mark-192.png'));
await renderAt(512).toFile(path.join(brandDir, 'fiwfh-mark-512.png'));

const manifest = {
  name: 'FIWFH — Foreign International WorkFinder Hub',
  short_name: 'FIWFH',
  description:
    'Overseas job information for Bangladeshi professionals, with sources, verification and no application fee.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: '#12304A',
  icons: [
    { src: '/brand/fiwfh-mark-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/brand/fiwfh-mark-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/brand/fiwfh-mark-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
await writeFile(
  path.join(publicDir, 'site.webmanifest'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8',
);

console.log('brand assets written: favicon.svg, favicon-32.png, apple-touch-icon.png,');
console.log('brand/fiwfh-mark-192.png, brand/fiwfh-mark-512.png, site.webmanifest');
