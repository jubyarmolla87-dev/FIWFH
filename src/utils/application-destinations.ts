/**
 * Application destination policy (Phase 0 trust gate).
 *
 * An "Apply Now" button may only be rendered for a destination that is a real
 * application page. Generic category pages, search results, informational
 * articles and unverified destinations are shown honestly as a source link.
 *
 * This list is deliberately explicit: a host is only treated as non-apply when
 * it was observed to be a listing/article during the source audit. New hosts
 * are not guessed at here; the declared frontmatter type takes precedence.
 */

const NON_APPLY_HOSTS = new Set([
  'raditi.eu',
  'praceaz.cz',
  'net-empregos.com',
  'andaluciaorienta.net',
  'e-engineering.kz',
  'karrier.mavcsoport.hu',
  'miningjobboard.com',
  'findjobs.ge',
]);

const NON_APPLY_TYPES = new Set([
  'aggregator-listing',
  'news-or-article',
  'source-only',
  'broken-or-expired',
]);

export type ApplicationDestinationType =
  | 'direct-employer-vacancy'
  | 'employer-career-page'
  | 'verified-third-party'
  | 'aggregator-listing'
  | 'news-or-article'
  | 'source-only'
  | 'broken-or-expired';

/** True only when the URL can honestly be presented as a direct application. */
export function isDirectApplication(
  url: string | undefined | null,
  declared?: string,
): boolean {
  if (!url) return false;
  if (declared && NON_APPLY_TYPES.has(declared)) return false;
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return !NON_APPLY_HOSTS.has(host);
  } catch {
    return false;
  }
}

/** The default classification for a URL, used to seed frontmatter review. */
export function suggestedDestinationType(
  url: string | undefined | null,
): ApplicationDestinationType {
  if (!url) return 'source-only';
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    if (NON_APPLY_HOSTS.has(host)) {
      return host === 'raditi.eu' ? 'news-or-article' : 'aggregator-listing';
    }
  } catch {
    return 'broken-or-expired';
  }
  return 'source-only'; // needs human classification before being called direct
}
