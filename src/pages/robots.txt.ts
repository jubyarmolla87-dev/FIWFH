import type { APIRoute } from 'astro';
import { INDEXING_ENABLED, IS_PREVIEW, SITE_URL } from '../data/site';

export const GET: APIRoute = () => {
  const allowIndexing = INDEXING_ENABLED && !IS_PREVIEW;

  // In preview we deliberately allow crawling so that search engines can read
  // the `noindex` meta tag. Blocking crawling would hide the directive.
  const body = allowIndexing
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /report/',
        '',
        `Sitemap: ${SITE_URL}/sitemap-index.xml`,
        '',
      ].join('\n')
    : ['User-agent: *', 'Allow: /', ''].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
