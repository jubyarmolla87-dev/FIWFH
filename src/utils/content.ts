/**
 * Shared page data loader.
 * Every view imports from here so eligibility rules are applied exactly once.
 */
import { getCollection } from 'astro:content';
import { DEMO_MODE, SITE, SITE_URL } from '../data/site';
import { OPERATIONAL_TIMEZONE } from '../utils/policy';
import { dateInZone } from '../utils/dates';
import { publicJobs, sortByNewest, type JobRecord } from '../utils/jobs';

export interface SiteData {
  jobs: JobRecord[];
  allJobs: JobRecord[];
  today: string;
  languageCounts: Record<string, number>;
}

/*
 * Build-time memoization (2026-12-22 deploy timeout fix).
 * loadSite() is called by MainLayout on EVERY generated page plus JobDetail,
 * Home and JobsIndex. With 8,000+ jobs that meant re-reading the whole
 * content collection, re-filtering and re-sorting it for each of ~16,000
 * pages, which pushed the Vercel build past its 45-minute limit.
 * The published set cannot change during one build, so compute it once per
 * build process and share the same arrays with every caller. Sharing the
 * array reference also lets buildJobEstimates cache by identity.
 */
let sitePromise: Promise<SiteData> | undefined;

export function loadSite(): Promise<SiteData> {
  sitePromise ??= (async () => {
    const today = dateInZone(OPERATIONAL_TIMEZONE);
    const entries = await getCollection('jobs');
    const allJobs: JobRecord[] = entries.map((entry) => ({
      id: entry.id,
      data: entry.data,
    }));
    const jobs = sortByNewest(
      publicJobs(allJobs, { demoMode: DEMO_MODE, today }),
    );
    const languageCounts: Record<string, number> = {};
    for (const job of jobs) {
      for (const language of job.data.languages) {
        languageCounts[language.code] = (languageCounts[language.code] ?? 0) + 1;
      }
    }
    return { jobs, allJobs, today, languageCounts };
  })();
  return sitePromise;
}

export { SITE, SITE_URL, DEMO_MODE, OPERATIONAL_TIMEZONE, dateInZone };
