/**
 * Static page-weight budget for the built site.
 *
 * Usage:
 *   npm run build        # this reads dist/, so build first
 *   npm run qa:budget
 *
 * The budget is deliberately modest and was set from the measured baseline on
 * 2026-12-01 (see docs/project-execution/PERFORMANCE_BUDGET.md). It is a weight
 * budget, not a Core Web Vitals score: nothing here measures LCP, CLS or INP,
 * and passing it is not a performance certification.
 *
 * Exit code 1 means the build grew past a recorded limit. That should be a
 * conscious decision (update the budget in the same commit, with a reason), not
 * a silent regression.
 */
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const KB = 1024;
const MB = 1024 * 1024;

/** Recorded limits, in bytes. Baseline column is the 2026-12-01 measurement.
 * 2026-12-16 revision (1070 pages): totalDist/htmlMax/largestFile raised for
 * page-count growth only (measured 129.59 MB / 2288 KB / 2288 KB — the jobs
 * index embeds every card). Median HTML, JS, CSS and image limits are
 * unchanged and stay as strict as before. See PERFORMANCE_BUDGET.md §2/§5.
 * 2026-12-17 revision (1150 pages): htmlMax/largestFile raised again for the
 * same reason only (measured 2593 KB at 426 published jobs). */
const BUDGET = {
  totalDist: { limit: 145 * MB, label: 'total dist/' },
  htmlMedian: { limit: 110 * KB, label: 'median HTML page' },
  htmlMax: { limit: 2750 * KB, label: 'largest HTML page' },
  jsTotal: { limit: 1.2 * MB, label: 'total JavaScript' },
  cssTotal: { limit: 200 * KB, label: 'total CSS' },
  imageTotal: { limit: 12 * MB, label: 'total images' },
  largestFile: { limit: 2.7 * MB, label: 'largest single file' },
};

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walk(full));
    else out.push({ file: full, size: st.size, ext: path.extname(name).toLowerCase() });
  }
  return out;
}

if (!statSync(DIST, { throwIfNoEntry: false })) {
  console.error('dist/ is missing — run `npm run build` first.');
  process.exit(1);
}

const files = walk(DIST);
const sum = (list) => list.reduce((n, f) => n + f.size, 0);
const byExt = (ext) => files.filter((f) => f.ext === ext);
const html = byExt('.html').map((f) => f.size).sort((a, b) => a - b);
const median = html.length ? html[Math.floor(html.length / 2)] : 0;

const actual = {
  totalDist: sum(files),
  htmlMedian: median,
  htmlMax: html.length ? html[html.length - 1] : 0,
  jsTotal: sum(byExt('.js')),
  cssTotal: sum(byExt('.css')),
  imageTotal: sum([...byExt('.png'), ...byExt('.webp'), ...byExt('.jpg'), ...byExt('.jpeg'), ...byExt('.svg')]),
  largestFile: files.reduce((m, f) => Math.max(m, f.size), 0),
};

const kb = (n) => `${(n / KB).toFixed(1)} KB`;
const mb = (n) => `${(n / MB).toFixed(2)} MB`;
const fmt = (key) => (key === 'totalDist' || key === 'imageTotal' || key === 'jsTotal' || key === 'cssTotal' ? mb(actual[key]) : kb(actual[key]));

let failed = 0;
console.log(`Page-weight budget · ${html.length} HTML files · ${files.length} files total\n`);
console.log('metric                  baseline      budget        measured   result');
const baseline = {
  totalDist: '38.57 MB',
  htmlMedian: '93.0 KB',
  htmlMax: '206.8 KB',
  jsTotal: '0.91 MB',
  cssTotal: '0.12 MB',
  imageTotal: '8.09 MB',
  largestFile: '1120.1 KB',
};
for (const [key, cfg] of Object.entries(BUDGET)) {
  const limit = key === 'totalDist' || key === 'imageTotal' || key === 'jsTotal' || key === 'cssTotal' ? mb(cfg.limit) : kb(cfg.limit);
  const ok = actual[key] <= cfg.limit;
  if (!ok) failed += 1;
  console.log(
    `${cfg.label.padEnd(23)} ${baseline[key].padStart(11)} ${limit.padStart(13)} ${fmt(key).padStart(13)}   ${ok ? 'ok' : 'OVER'}`,
  );
}

const largest = files.reduce((a, b) => (b.size > a.size ? b : a));
console.log(`\nlargest file: ${mb(largest.size)} · ${path.relative(DIST, largest.file)}`);
console.log(`includes the 4 brand PNGs (1.12 MB max), which pages reference only through sized <img> tags.`);

if (failed > 0) {
  console.error(`\n${failed} budget limit(s) exceeded. Update docs/project-execution/PERFORMANCE_BUDGET.md with a reason, then raise the limit.`);
  process.exit(1);
}
console.log('\nAll static budget limits are within the recorded values.');
