/**
 * Plain-JS mirror of the pure matching logic in
 * `src/lib/alert-subscriptions.ts` (that file is TypeScript for the site
 * build; Vercel functions here run plain Node). Keep the two in sync —
 * tests/alert-subscriptions.test.mjs asserts parity on shared cases.
 *
 * Matching rule: empty country+sector selection follows everything;
 * otherwise a job matches when its country OR its sector is selected.
 * Only jobs published on/after the subscription date and not already
 * emailed are "new" for a subscriber.
 */

export function subscriptionMatchesJob(sub, job) {
  const countries = Array.isArray(sub?.countries) ? sub.countries : [];
  const sectors = Array.isArray(sub?.sectors) ? sub.sectors : [];
  if (countries.length === 0 && sectors.length === 0) return true;
  return (
    (countries.length > 0 && countries.includes(job?.country)) ||
    (sectors.length > 0 && sectors.includes(job?.sector))
  );
}

export function newJobsForSubscription(sub, jobs, limit = 20) {
  const createdDate = String(sub?.createdAt ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(createdDate)) return [];
  const sent = new Set(Array.isArray(sub?.sentJobIds) ? sub.sentJobIds : []);
  return (Array.isArray(jobs) ? jobs : [])
    .filter(
      (job) =>
        job &&
        typeof job.id === 'string' &&
        !sent.has(job.id) &&
        String(job.publishedAt ?? '').slice(0, 10) >= createdDate &&
        subscriptionMatchesJob(sub, job),
    )
    .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
    .slice(0, limit);
}

export function unsubscribePath(lang, subscriptionId, token) {
  const prefix = lang === 'bn' ? '/bn' : '';
  const query = new URLSearchParams({ unsub: subscriptionId, t: token });
  return `${prefix}/alerts/?${query.toString()}`;
}
