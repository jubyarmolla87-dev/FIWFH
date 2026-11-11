/**
 * URL safety helpers for outbound links.
 * Only http(s) destinations are ever rendered as clickable links.
 */

export function isSafeExternalUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function externalHost(url: string | undefined | null): string {
  if (!isSafeExternalUrl(url)) return '';
  try {
    return new URL(url as string).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/** Adds a UTM tag so outbound clicks can be attributed, without changing meaning. */
export function withUtm(url: string, campaign = 'job'): string {
  if (!isSafeExternalUrl(url)) return url;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('utm_source', 'fiwfh');
    parsed.searchParams.set('utm_medium', 'referral');
    parsed.searchParams.set('utm_campaign', campaign);
    return parsed.toString();
  } catch {
    return url;
  }
}
