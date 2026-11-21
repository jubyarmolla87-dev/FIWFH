// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://fiwfh.vercel.app';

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
              /* Private account surfaces carry noindex and must never be in the sitemap. */
              !/^\/?(?:bn\/)?(?:profile|dashboard|saved-jobs|favorites|alerts|career-readiness|preferences)\/?$/.test(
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
  },
  devToolbar: {
    enabled: false,
  },
});
