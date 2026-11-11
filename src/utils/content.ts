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
}

export async function loadSite(): Promise<SiteData> {
  const today = dateInZone(OPERATIONAL_TIMEZONE);
  const entries = await getCollection('jobs');
  const allJobs: JobRecord[] = entries.map((entry) => ({
    id: entry.id,
    data: entry.data,
  }));
  const jobs = sortByNewest(
    publicJobs(allJobs, { demoMode: DEMO_MODE, today }),
  );
  return { jobs, allJobs, today };
}

export { SITE, SITE_URL, DEMO_MODE, OPERATIONAL_TIMEZONE, dateInZone };
