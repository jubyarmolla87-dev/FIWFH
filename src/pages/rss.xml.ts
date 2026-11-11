import type { APIRoute } from 'astro';
import { loadSite } from '../utils/content';
import { SITE, SITE_URL } from '../data/site';
import { localePath } from '../i18n/routing';

const escape = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const { jobs } = await loadSite();
  const items = jobs.slice(0, 50);

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(SITE.brand)} — ${escape('International jobs')}</title>
    <link>${SITE_URL}${localePath('mixed', 'jobs')}</link>
    <description>${escape(SITE.descriptionBn)}</description>
    <language>bn</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items
  .map((job) => {
    const url = `${SITE_URL}${localePath('mixed', `jobs/${job.id}`)}`;
    return `    <item>
      <title>${escape(job.data.title.bn)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${job.data.publishedAt}T00:00:00+06:00`).toUTCString()}</pubDate>
      <description>${escape(job.data.summary.bn)}</description>
    </item>`;
  })
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
