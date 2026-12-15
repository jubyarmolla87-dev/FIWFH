/**
 * Visitor job-alert subscriptions — pure validation/matching logic shared by
 * the subscribe form (browser) and mirrored by the digest sender in
 * `api/_lib/alerts/`. No Firebase and no network code lives here, so the
 * rules that decide "who gets which email" are unit-testable offline.
 *
 * A subscription is stored by the visitor's browser in the Firestore
 * `alertSubscriptions` collection (create-only public rules; see
 * firestore.rules). The daily sender (`api/alerts-cron`) reads active
 * subscriptions with a service account, matches them against newly
 * published jobs, and emails a digest that always carries an unsubscribe
 * link built from the subscription id + token below.
 */

export type AlertLang = 'bn' | 'en';

export interface AlertSubscriptionInput {
  email: string;
  countries: string[];
  sectors: string[];
  lang: AlertLang;
}

export interface AlertSubscriptionDoc extends AlertSubscriptionInput {
  token: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  /** Job ids already emailed to this subscriber (server-managed). */
  sentJobIds: string[];
}

export interface AlertJobRef {
  id: string;
  country: string;
  sector: string;
  publishedAt: string;
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

export function normalizeAlertEmail(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidAlertEmail(value: unknown): boolean {
  const email = normalizeAlertEmail(value);
  return email.length >= 5 && email.length <= 254 && EMAIL_RE.test(email) && !email.includes('..');
}

/**
 * Validate a subscription against the live registries. Returns a list of
 * stable error codes (empty when valid): 'email' | 'countries' | 'sectors'
 * | 'lang'. Unknown country/sector ids are rejected, never stored.
 */
export function validateAlertSubscription(
  input: AlertSubscriptionInput,
  allowedCountries: readonly string[],
  allowedSectors: readonly string[],
): string[] {
  const errors: string[] = [];
  if (!isValidAlertEmail(input.email)) errors.push('email');
  const countries = new Set(allowedCountries);
  const sectors = new Set(allowedSectors);
  if (!Array.isArray(input.countries) || input.countries.some((c) => !countries.has(c))) {
    errors.push('countries');
  }
  if (!Array.isArray(input.sectors) || input.sectors.some((s) => !sectors.has(s))) {
    errors.push('sectors');
  }
  if (input.lang !== 'bn' && input.lang !== 'en') errors.push('lang');
  return errors;
}

/** Dedupe + trim a subscription into the exact shape stored in Firestore. */
export function normalizeAlertSubscription(input: AlertSubscriptionInput): AlertSubscriptionInput {
  const uniq = (values: string[]) => [...new Set((values ?? []).map((v) => String(v).trim()).filter(Boolean))];
  return {
    email: normalizeAlertEmail(input.email),
    countries: uniq(input.countries),
    sectors: uniq(input.sectors),
    lang: input.lang === 'en' ? 'en' : 'bn',
  };
}

/**
 * Matching rule (same semantics as account alert preferences): an empty
 * selection follows everything; otherwise a job matches when its country
 * OR its sector is selected.
 */
export function subscriptionMatchesJob(
  sub: Pick<AlertSubscriptionInput, 'countries' | 'sectors'>,
  job: Pick<AlertJobRef, 'country' | 'sector'>,
): boolean {
  if (sub.countries.length === 0 && sub.sectors.length === 0) return true;
  return (
    (sub.countries.length > 0 && sub.countries.includes(job.country)) ||
    (sub.sectors.length > 0 && sub.sectors.includes(job.sector))
  );
}

/**
 * New jobs for one subscription: matching, not already emailed, and
 * published no earlier than the subscription date (so subscribing never
 * dumps the whole archive into the first digest), most recent first.
 */
export function newJobsForSubscription<T extends AlertJobRef>(
  sub: AlertSubscriptionDoc,
  jobs: T[],
  limit = 20,
): T[] {
  const createdDate = sub.createdAt.slice(0, 10);
  const sent = new Set(sub.sentJobIds ?? []);
  return jobs
    .filter(
      (job) =>
        !sent.has(job.id) &&
        job.publishedAt.slice(0, 10) >= createdDate &&
        subscriptionMatchesJob(sub, job),
    )
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

/** 256-bit unsubscribe token (URL-safe). The email link carries id + token. */
export function generateUnsubscribeToken(): string {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function buildSubscriptionDoc(
  input: AlertSubscriptionInput,
  token: string,
  nowIso: string,
): AlertSubscriptionDoc {
  const normalized = normalizeAlertSubscription(input);
  return {
    ...normalized,
    token,
    active: true,
    createdAt: nowIso,
    updatedAt: nowIso,
    sentJobIds: [],
  };
}

/** Unsubscribe URL path (relative) for a subscription, used in every email.
 *  The alerts account page lives at /alerts/ (and /bn/alerts/), like the
 *  other account sub-pages — there is no /profile/alerts/ route. */
export function unsubscribePath(lang: AlertLang, subscriptionId: string, token: string): string {
  const prefix = lang === 'bn' ? '/bn' : '';
  const query = new URLSearchParams({ unsub: subscriptionId, t: token });
  return `${prefix}/alerts/?${query.toString()}`;
}
