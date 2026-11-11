/**
 * Post-build integrity checks for the static output.
 * Usage: node scripts/check-links.mjs
 *
 * Verifies:
 *  - every internal href/src resolves to a real file in dist/
 *  - every HTML page has a title, meta description, canonical and html lang
 *  - no accidental "undefined"/"[object Object]" leaked into the markup
 *  - draft / level-C demo records are absent from the output
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const root = process.cwd();
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

const files = walk(dist);
const htmlFiles = files.filter((f) => extname(f) === '.html');
const errors = [];

const resolveTarget = (urlPath) => {
  const clean = urlPath.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return null; // external or relative, skip
  const target = join(dist, clean);
  if (existsSync(target)) {
    if (statSync(target).isDirectory()) {
      return existsSync(join(target, 'index.html')) ? true : false;
    }
    return true;
  }
  if (existsSync(join(dist, clean, 'index.html'))) return true;
  if (existsSync(`${target}.html`)) return true;
  return false;
};

let linkCount = 0;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(dist, file).replace(/\\/g, '/');

  // --- structural checks -------------------------------------------------
  if (!/<title>[^<]{3,}<\/title>/.test(html)) errors.push(`${rel}: missing <title>`);
  if (!/<meta name="description" content="[^"]{10,}"/.test(html))
    errors.push(`${rel}: missing meta description`);
  if (!/<link rel="canonical" href="[^"]+"/.test(html) && rel !== '404.html')
    errors.push(`${rel}: missing canonical`);
  if (!/<html lang="(bn|en)"/.test(html)) errors.push(`${rel}: missing/incorrect html lang`);
  if (html.includes('[object Object]')) errors.push(`${rel}: leaked [object Object]`);
  if (/>undefined</.test(html)) errors.push(`${rel}: leaked literal "undefined"`);

  // --- internal link checks ---------------------------------------------
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const url = match[1];
    if (url.startsWith('//')) continue;
    if (url.startsWith('/_astro/') || url.startsWith('/images/')) {
      linkCount++;
      if (!resolveTarget(url)) errors.push(`${rel}: broken asset ${url}`);
      continue;
    }
    linkCount++;
    if (!resolveTarget(url)) errors.push(`${rel}: broken link ${url}`);
  }
}

// --- policy checks -------------------------------------------------------
const forbidden = ['jobs/_draft-example', 'jobs/_level-c-example'];
for (const path of forbidden) {
  if (existsSync(join(dist, path))) errors.push(`policy violation: ${path} was published`);
}

const jobsIndex = join(dist, 'jobs', 'index.html');
if (existsSync(jobsIndex)) {
  const html = readFileSync(jobsIndex, 'utf8');
  if (html.includes('ড্রাফট উদাহরণ')) errors.push('policy violation: draft record appears in /jobs/');
  if (html.includes('স্তর C উদাহরণ')) errors.push('policy violation: level C record appears in /jobs/');
}

// --- report --------------------------------------------------------------
console.log(`Checked ${htmlFiles.length} HTML files and ${linkCount} internal links.`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s) found:\n`);
  for (const e of errors.slice(0, 60)) console.error(` - ${e}`);
  if (errors.length > 60) console.error(` ... and ${errors.length - 60} more`);
  process.exit(1);
}
console.log('All integrity checks passed.');
