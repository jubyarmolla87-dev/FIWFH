// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://fiwfh.vercel.app';
const indexingEnabled = (process.env.PUBLIC_INDEXING_ENABLED ?? 'false') === 'true';

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    // The sitemap is only generated once the owner enables public indexing.
    ...(indexingEnabled
      ? [
          sitemap({
            filter: (page) => !page.includes('/404'),
          }),
        ]
      : []),
  ],
  devToolbar: {
    enabled: false,
  },
});
