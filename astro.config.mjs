// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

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
              !/^\/?(?:bn\/)?(?:profile|dashboard|saved-jobs|favorites|alerts|career-readiness|preferences|admin)\/?$/.test(
                new URL(page).pathname,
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
    parallelPrerender: { workers: 2 },
  },
});
