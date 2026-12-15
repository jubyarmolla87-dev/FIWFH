import type { APIRoute } from 'astro';
import { loadSite } from '../utils/content';

/**
 * Machine-readable list of published jobs for the alert digest sender
 * (`api/alerts-cron`). The sender fetches this JSON daily, matches each
 * subscriber's country/sector picks, and emails only genuinely new jobs.
 * Demo fixtures and drafts are excluded by `loadSite`'s public filter.
 */
export const GET: APIRoute = async () => {
  const { jobs } = await loadSite();
  const published = [...jobs]
    .sort((a, b) => b.data.publishedAt.localeCompare(a.data.publishedAt))
    .slice(0, 150)
    .map((job) => ({
      id: job.id,
      titleBn: job.data.title.bn,
      titleEn: job.data.title.en,
      country: job.data.country,
      sector: job.data.sector,
      publishedAt: job.data.publishedAt,
      deadline: job.data.deadline ?? null,
    }));
  return new Response(
    JSON.stringify({ generatedFrom: 'fiwfhly.cv', count: published.length, jobs: published }),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  );
};
