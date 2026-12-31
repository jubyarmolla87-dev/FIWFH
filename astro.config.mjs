// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

/*
 * Sitemap quality gate (AdSense audit 2026-12-28): a country page with no
 * published jobs is noindex on the page itself, so it must not be advertised
 * in the sitemap either. Country id -> slug comes from the registry files;
 * published-job countries come from job frontmatter. Reading frontmatter
 * heads only keeps this cheap at 15k+ jobs.
 */
const NON_APPLY_TYPES = new Set(['aggregator-listing', 'news-or-article', 'source-only', 'broken-or-expired']);
const NON_APPLY_HOSTS = new Set(['raditi.eu', 'praceaz.cz', 'net-empregos.com', 'andaluciaorienta.net', 'e-engineering.kz', 'karrier.mavcsoport.hu', 'miningjobboard.com', 'findjobs.ge']);
function sitemapQualityGate() {
  try {
    const slugById = new Map();
    for (const file of ['src/data/countries.ts', 'src/data/countries-all.ts']) {
      const text = readFileSync(new URL(`./${file}`, import.meta.url), 'utf8');
      for (const m of text.matchAll(/id:\s*'([^']+)',\s*\n\s*slug:\s*'([^']+)'/g)) {
        slugById.set(m[1], m[2]);
      }
    }
    const withJobs = new Set();
    const excludedJobs = new Set();
    for (const name of readdirSync(new URL('./src/content/jobs/', import.meta.url))) {
      if (!name.endsWith('.md')) continue;
      const head = readFileSync(new URL(`./src/content/jobs/${name}`, import.meta.url), 'utf8').slice(0, 4000);
      if (!/^status:\s*"?published"?/m.test(head)) continue;
      if (!/^ownerApproved:\s*true/m.test(head)) continue;
      if (/^verification:\s*"?C"?/m.test(head)) continue;
      if (!/^applicationUrl:/m.test(head)) continue;
      const today = new Date().toISOString().slice(0, 10);
      const deadline = head.match(/^deadline:\s*"?([0-9-]{10})/m)?.[1];
      const reviewDue = head.match(/^reviewDueAt:\s*"?([0-9-]{10})/m)?.[1];
      if (deadline && deadline < today) continue;
      if (!deadline && reviewDue && reviewDue < today) continue;
      const country = head.match(/^country:\s*"?([^"\n]+)"?/m)?.[1]?.trim();
      const slug = country && slugById.get(country);
      if (slug) withJobs.add(slug);
      /* Unverified-link job pages are noindex in the template; keep them
         out of the sitemap too. Mirrors utils/application-destinations.ts. */
      const destType = head.match(/^applicationDestinationType:\s*"?([^"\n]+)"?/m)?.[1]?.trim();
      const applyUrl = head.match(/^applicationUrl:\s*"?([^"\s]+)"?/m)?.[1];
      let host = '';
      try { host = new URL(applyUrl).hostname.toLowerCase().replace(/^www\./, ''); } catch {}
      if ((destType && NON_APPLY_TYPES.has(destType)) || NON_APPLY_HOSTS.has(host)) {
        excludedJobs.add(name.replace(/\.md$/, ''));
      }
    }
    return { withJobs, excludedJobs };
  } catch {
    return null; // never break the build over the sitemap gate
  }
}
const sitemapGate = sitemapQualityGate();

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://fiwfhly.cv';

/**
 * Launch flags, resolved once and shared with the app through `vite.define`.
 *
 * Vite only exposes `PUBLIC_`-prefixed variables to `import.meta.env`, so
 * `VERCEL_ENV` has to be handed over explicitly. Vercel sets it to
 * `production` for a production deployment and `preview` for every other one,
 * which is exactly the signal needed: production goes live and indexable, a
 * preview deployment of the same commit stays noindex. An explicit
 * `PUBLIC_SITE_STAGE` / `PUBLIC_INDEXING_ENABLED` still overrides both.
 */
const vercelEnv = process.env.VERCEL_ENV ?? '';
const stage = process.env.PUBLIC_SITE_STAGE ?? (vercelEnv === 'production' ? 'launch' : 'preview');
const isPreview = stage !== 'launch';
const indexingEnabled = (process.env.PUBLIC_INDEXING_ENABLED ?? (isPreview ? 'false' : 'true')) === 'true';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    // A sitemap is only published when the build is allowed to be indexed, so
    // a preview deployment never advertises URLs to a crawler.
    ...(indexingEnabled
      ? [
          sitemap({
            /*
             * Two exclusions:
             *  - the 404 page;
             *  - DEMO job pages, which carry `noindex` on purpose. A sitemap
             *    that asks for a page to be indexed while the page says noindex
             *    is a contradiction, and the demo fixtures are not real jobs.
             */
            filter: (page) =>
              !page.includes('/404') &&
              !/\/jobs\/demo-[^/]*\/?$/.test(page) &&
              /* Private account surfaces and the owner admin panel carry noindex
                 and must never be in the sitemap. */
              !/^\/?(?:bn\/)?(?:profile|dashboard|saved-jobs|favorites|career-readiness|preferences|admin)\/?$/.test(
                new URL(page).pathname,
              ) &&
              /* 0-job country pages are noindex; keep them out of the sitemap. */
              !(
                sitemapGate &&
                /^\/(?:bn\/)?countries\/([^/]+)\/$/.test(new URL(page).pathname) &&
                !sitemapGate.withJobs.has(new URL(page).pathname.match(/^\/(?:bn\/)?countries\/([^/]+)\/$/)[1])
              ) &&
              !(
                sitemapGate &&
                /^\/(?:bn\/)?jobs\/([^/]+)\/$/.test(new URL(page).pathname) &&
                sitemapGate.excludedJobs.has(new URL(page).pathname.match(/^\/(?:bn\/)?jobs\/([^/]+)\/$/)[1])
              ),
          }),
        ]
      : []),
  ],
  vite: {
    define: {
      __VERCEL_ENV__: JSON.stringify(vercelEnv),
    },
    build: {
      /*
       * Astro 7 minifies CSS with Lightning CSS, whose default browser targets
       * are modern enough to rewrite `@media (max-width: 560px)` into the Media
       * Queries Level 4 range form `@media (width<=560px)`. Safari only
       * understands that from 16.4, Chrome/Edge from 104 and Firefox from 102;
       * on anything older every responsive rule would be dropped, so a phone
       * would get the desktop layout. Pinning the targets to the last versions
       * without that syntax keeps the legacy `max-width` form (and the
       * vendor-prefix set) that the Astro 5 / esbuild build produced.
       */
      cssMinify: 'lightningcss',
      cssTarget: ['chrome103', 'edge103', 'firefox101', 'safari16.3'],
    },
    css: {
      lightningcss: {
        targets: {
          chrome: (103 << 16),
          edge: (103 << 16),
          firefox: (101 << 16),
          safari: (16 << 16) | (3 << 8),
        },
      },
    },
  },
  devToolbar: {
    enabled: false,
  },
  /*
   * 13,000+ jobs x 2 languages = 26,000+ static pages. Rendering them one at
   * a time on a single core exceeded Vercel's 45-minute build limit
   * (2026-12-22). Parallel prerendering spreads page rendering across CPU
   * cores, but each worker loads its own copy of the whole job collection
   * (loadSite memoization is per worker), so memory grows with worker count.
   * At 4 workers the production build ran out of memory and was SIGKILLed
   * (2026-12-25, commit 40c5547); capped at 2 to halve peak build memory
   * while staying well inside the build time limit.
   */
  experimental: {
    parallelPrerender: { workers: 1 },
  },
});
