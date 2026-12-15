/**
 * Read-only accessibility + per-route SEO audit over every built HTML file.
 *
 * Usage:
 *   npm run build            # the audit reads dist/, so build first
 *   node scripts/audit-a11y-seo.mjs [--json]
 *
 * It never edits the build and never touches the network. Exit code is 1 when
 * any objective defect is found, so it can gate a release. `parse5` is already
 * part of the Astro dependency tree; it is declared in devDependencies so this
 * script keeps working after a clean install.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const ORIGIN = 'https://fiwfhly.cv';
const JSON_OUT = process.argv.includes('--json');

/** Account routes + the owner admin panel: noindex, nofollow, never in the sitemap. */
const PRIVATE = new Set([
  'admin',
  'profile',
  'dashboard',
  'saved-jobs',
  'favorites',
  'preferences',
  'career-readiness',
  'alerts',
]);

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) out.push(...htmlFiles(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function walk(node, fn) {
  fn(node);
  for (const child of node.childNodes ?? []) walk(child, fn);
  if (node.content) walk(node.content, fn);
}
const attrs = (n) => Object.fromEntries((n.attrs ?? []).map((a) => [a.name, a.value]));
const text = (n) => {
  let out = '';
  walk(n, (x) => {
    if (x.nodeName === '#text') out += x.value;
    if (x.nodeName === 'img') {
      const alt = (x.attrs ?? []).find((a) => a.name === 'alt');
      if (alt) out += ' ' + alt.value;
    }
  });
  return out.replace(/\s+/g, ' ').trim();
};

const parentOf = new WeakMap();
function mapParents(node, parent = null) {
  parentOf.set(node, parent);
  for (const child of node.childNodes ?? []) mapParents(child, node);
  if (node.content) mapParents(node.content, node);
}
function isInside(node, tags) {
  let parent = parentOf.get(node);
  while (parent) {
    if (tags.includes(parent.nodeName)) return true;
    parent = parentOf.get(parent);
  }
  return false;
}
function hasHiddenAncestor(node) {
  let parent = parentOf.get(node);
  while (parent) {
    if (attrs(parent).hidden !== undefined) return true;
    parent = parentOf.get(parent);
  }
  return false;
}

function pagePath(file) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}
const isPrivate = (p) =>
  [...PRIVATE].some(
    (id) => p === `/${id}/` || p === `/bn/${id}/` || p.startsWith(`/${id}/`) || p.startsWith(`/bn/${id}/`),
  );

const findings = [];
const pages = [];
const add = (file, rule, detail) => findings.push({ file, rule, detail });

for (const file of htmlFiles(DIST)) {
  const p = pagePath(file);
  const doc = parse(readFileSync(file, 'utf8'));
  mapParents(doc);

  const labelFor = new Set();
  walk(doc, (n) => {
    const a = attrs(n);
    if (n.nodeName === 'label' && a.for) labelFor.add(a.for);
  });

  const page = {
    path: p,
    lang: '',
    title: '',
    desc: '',
    canonical: [],
    hreflang: [],
    robots: [],
    og: {},
    twitter: {},
    jsonLd: 0,
    jsonLdBad: 0,
    h1: [],
    headings: [],
    imgs: 0,
    imgNoAlt: 0,
    main: 0,
    bannerHeaders: 0,
    footer: 0,
    skipLink: false,
    duplicateIds: [],
    positiveTabindex: 0,
    unnamedLinks: 0,
    unnamedButtons: 0,
    unlabeledControls: 0,
    ariaHiddenFocusable: 0,
    emptyHeadings: 0,
    hasJobEmpty: false,
    hasGuideEmpty: false,
  };
  const ids = new Map();
  let hasMainId = false;

  walk(doc, (n) => {
    const a = attrs(n);
    if (n.nodeName === 'html') page.lang = a.lang ?? '';
    if (n.nodeName === 'title') page.title = text(n);
    if (n.nodeName === 'meta' && a.name === 'description') page.desc = a.content ?? '';
    if (n.nodeName === 'meta' && a.name === 'robots') page.robots.push(a.content ?? '');
    if (n.nodeName === 'meta' && a.property?.startsWith('og:')) page.og[a.property] = a.content ?? '';
    if (n.nodeName === 'meta' && a.name?.startsWith('twitter:')) page.twitter[a.name] = a.content ?? '';
    if (n.nodeName === 'link' && a.rel === 'canonical') page.canonical.push(a.href ?? '');
    if (n.nodeName === 'link' && a.rel === 'alternate' && a.hreflang) {
      page.hreflang.push(`${a.hreflang}=${a.href ?? ''}`);
    }
    if (n.nodeName === 'script' && a.type === 'application/ld+json') {
      page.jsonLd += 1;
      try {
        JSON.parse(text(n));
      } catch {
        page.jsonLdBad += 1;
      }
    }
    if (n.nodeName === 'h1') page.h1.push(text(n));
    if (/^h[1-6]$/.test(n.nodeName)) {
      const label = text(n);
      page.headings.push(`${n.nodeName}:${label.slice(0, 40)}`);
      if (!label) page.emptyHeadings += 1;
    }
    if (n.nodeName === 'img') {
      page.imgs += 1;
      if (!('alt' in a)) page.imgNoAlt += 1;
    }
    if (n.nodeName === 'main') {
      page.main += 1;
      if (a.id === 'main') hasMainId = true;
    }
    if (n.nodeName === 'header') {
      if (!isInside(n, ['main', 'article', 'section', 'nav', 'aside'])) page.bannerHeaders += 1;
    }
    if (n.nodeName === 'footer') page.footer += 1;
    if (n.nodeName === 'a' && a.class?.split(' ').includes('skip-link') && a.href === '#main') {
      page.skipLink = true;
    }
    if (a.id) ids.set(a.id, (ids.get(a.id) ?? 0) + 1);
    if (a.tabindex && Number(a.tabindex) > 0) page.positiveTabindex += 1;
    if (a['data-empty'] !== undefined) page.hasJobEmpty = true;
    if (a['data-guide-empty'] !== undefined) page.hasGuideEmpty = true;

    const hiddenControl =
      a.hidden !== undefined ||
      a['aria-hidden'] === 'true' ||
      a.tabindex === '-1' ||
      a.disabled !== undefined ||
      hasHiddenAncestor(n);
    const focusable =
      (n.nodeName === 'a' && a.href) ||
      n.nodeName === 'button' ||
      n.nodeName === 'select' ||
      n.nodeName === 'textarea' ||
      (n.nodeName === 'input' && a.type !== 'hidden');
    if (a['aria-hidden'] === 'true' && focusable && !hiddenControl) page.ariaHiddenFocusable += 1;

    if (n.nodeName === 'a' && a.href) {
      if (!(text(n) || a['aria-label'] || a.title)) page.unnamedLinks += 1;
    }
    if (n.nodeName === 'button') {
      if (!(text(n) || a['aria-label'] || a.title)) page.unnamedButtons += 1;
    }
    if (n.nodeName === 'input' || n.nodeName === 'select' || n.nodeName === 'textarea') {
      const type = a.type ?? '';
      if (n.nodeName === 'input' && ['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) return;
      const labelled =
        a['aria-label'] ||
        a['aria-labelledby'] ||
        a.title ||
        (a.id && labelFor.has(a.id)) ||
        isInside(n, ['label']);
      if (!labelled && !hiddenControl) page.unlabeledControls += 1;
    }
  });

  page.duplicateIds = [...ids.entries()].filter(([, n]) => n > 1).map(([id, n]) => `${id}×${n}`);
  page.skipTarget = hasMainId;
  pages.push(page);

  // ---- SEO ---------------------------------------------------------------
  const is404 = p === '/404.html';
  /* /admin/ is a standalone owner tool with no Bengali twin, so the
     EN/BN hreflang pair does not apply to it (every other check still does). */
  const isAdmin = p === '/admin/';
  const expected = p === '/' ? `${ORIGIN}/` : `${ORIGIN}${p}`;
  const lang = p === '/bn/' || p.startsWith('/bn/') ? 'bn' : 'en';

  if (page.lang !== lang) add(p, 'html-lang', `${page.lang || '(missing)'} != ${lang}`);
  if (!page.title.trim()) add(p, 'title', 'empty title');
  if (!page.desc.trim()) add(p, 'meta-description', 'empty description');
  if (page.jsonLdBad) add(p, 'json-ld', `${page.jsonLdBad} unparsable block(s)`);

  for (const key of ['og:title', 'og:description', 'og:url', 'og:image']) {
    if (!page.og[key]) add(p, 'og-tag', `missing ${key}`);
  }
  if (page.og['og:url'] && page.canonical[0] && page.og['og:url'] !== page.canonical[0]) {
    add(p, 'og-url', `${page.og['og:url']} != canonical ${page.canonical[0]}`);
  }
  if (!page.twitter['twitter:card']) add(p, 'twitter-card', 'missing twitter:card');

  if (!is404) {
    if (page.canonical.length !== 1) add(p, 'canonical-count', String(page.canonical.length));
    else if (page.canonical[0] !== expected) add(p, 'canonical-value', `${page.canonical[0]} != ${expected}`);

    if (!isAdmin) {
      const map = Object.fromEntries(page.hreflang.map((x) => x.split('=')));
      const en = p.startsWith('/bn/') ? p.slice(3) : p;
      const bn = p.startsWith('/bn/') ? p : `/bn${p}`;
      // Bengali is the default language (Batch 43), so x-default is the /bn/ URL.
      const alts = { en: `${ORIGIN}${en}`, 'bn-BD': `${ORIGIN}${bn}`, 'x-default': `${ORIGIN}${bn}` };
      for (const [code, href] of Object.entries(alts)) {
        if (map[code] !== href) add(p, 'hreflang', `${code}: ${map[code] ?? '(missing)'} != ${href}`);
      }
    }
  } else {
    if (page.canonical.length) add(p, 'canonical-404', page.canonical.join(','));
    if (!page.robots.some((r) => /noindex/i.test(r))) add(p, '404-noindex', page.robots.join(','));
  }

  if (isPrivate(p) && !page.robots.some((r) => /noindex/i.test(r) && /nofollow/i.test(r))) {
    add(p, 'private-noindex', page.robots.join(',') || '(missing)');
  }

  // ---- Accessibility -----------------------------------------------------
  if (page.h1.length !== 1) add(p, 'h1-count', String(page.h1.length));
  if (page.h1.some((h) => !h.trim())) add(p, 'h1-empty', 'empty heading text');
  if (page.imgNoAlt) add(p, 'img-alt', `${page.imgNoAlt}/${page.imgs} images missing alt`);
  if (page.main !== 1) add(p, 'main-landmark', String(page.main));
  if (page.bannerHeaders !== 1) add(p, 'header-landmark', String(page.bannerHeaders));
  if (page.footer !== 1) add(p, 'footer-landmark', String(page.footer));
  if (!page.skipLink) add(p, 'skip-link', 'missing skip-link to #main');
  if (!page.skipTarget) add(p, 'skip-target', 'no element with id="main"');
  if (page.duplicateIds.length) add(p, 'duplicate-id', page.duplicateIds.join(', '));
  if (page.positiveTabindex) add(p, 'positive-tabindex', String(page.positiveTabindex));
  if (page.unnamedLinks) add(p, 'link-name', String(page.unnamedLinks));
  if (page.unnamedButtons) add(p, 'button-name', String(page.unnamedButtons));
  if (page.unlabeledControls) add(p, 'form-label', String(page.unlabeledControls));
  if (page.ariaHiddenFocusable) add(p, 'aria-hidden-focusable', String(page.ariaHiddenFocusable));
  if (page.emptyHeadings) add(p, 'empty-heading', String(page.emptyHeadings));

  let prev = 0;
  for (const h of page.headings) {
    const level = Number(h[1]);
    if (prev && level > prev + 1) add(p, 'heading-order', `${prev} -> ${level}`);
    prev = level;
  }
}

for (const p of pages) {
  if ((p.path === '/jobs/' || p.path === '/bn/jobs/') && !p.hasJobEmpty) {
    add(p.path, 'empty-state-markup', 'missing [data-empty]');
  }
  if ((p.path === '/guides/' || p.path === '/bn/guides/') && !p.hasGuideEmpty) {
    add(p.path, 'empty-state-markup', 'missing [data-guide-empty]');
  }
}

const titleMap = new Map();
for (const p of pages) {
  if (p.path === '/404.html' || !p.title.trim()) continue;
  const key = p.title.trim();
  if (!titleMap.has(key)) titleMap.set(key, []);
  titleMap.get(key).push(p.path);
}
const duplicateTitles = [...titleMap.entries()].filter(([, list]) => list.length > 1);

const byRule = Object.fromEntries(
  [...new Set(findings.map((f) => f.rule))].map((r) => [r, findings.filter((f) => f.rule === r).length]),
);
const privatePages = pages.filter((p) => isPrivate(p.path));
const report = {
  pages: pages.length,
  findings: findings.length,
  byRule,
  duplicateTitles: duplicateTitles.map(([title, list]) => ({ title, list })),
  indexableInBuild: pages.filter((p) => !p.robots.some((r) => /noindex/i.test(r))).length,
  noindexInBuild: pages.filter((p) => p.robots.some((r) => /noindex/i.test(r))).length,
  privatePages: privatePages.length,
  missingPrivateNoindex: privatePages
    .filter((p) => !p.robots.some((r) => /noindex/i.test(r) && /nofollow/i.test(r)))
    .map((p) => p.path),
  pagesWithFindings: [...new Set(findings.map((f) => f.file))].length,
  findingsDetail: findings,
};

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Accessibility + SEO audit · ${pages.length} pages`);
  console.log(`  indexable: ${report.indexableInBuild} · noindex: ${report.noindexInBuild}`);
  console.log(`  findings: ${findings.length}`);
  for (const [rule, n] of Object.entries(byRule)) console.log(`    ${rule}: ${n}`);
  if (duplicateTitles.length) {
    console.log(`  duplicate titles: ${duplicateTitles.length}`);
    for (const [title, list] of duplicateTitles.slice(0, 10)) {
      console.log(`    "${title.slice(0, 60)}" -> ${list.join(', ')}`);
    }
  }
  for (const f of findings.slice(0, 60)) console.log(`  ✗ ${f.file} [${f.rule}] ${f.detail}`);
  console.log(findings.length === 0 ? '  ✓ clean' : '  ✗ defects found');
}

process.exitCode = findings.length > 0 || duplicateTitles.length > 0 ? 1 : 0;
