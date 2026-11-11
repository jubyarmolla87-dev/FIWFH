import type { Lang } from '../data/site';

export const LANGS: Lang[] = ['mixed', 'bn', 'en'];

export const LANG_LABELS: Record<Lang, { short: string; long: string }> = {
  mixed: { short: 'বাংলা + English', long: 'বাংলা + English (Bilingual)' },
  bn: { short: 'শুধু বাংলা', long: 'শুধু বাংলা (Bengali only)' },
  en: { short: 'English', long: 'English only' },
};

/**
 * Build a URL for a logical path in a given language mode.
 * Logical paths never contain a language prefix and never contain a trailing slash.
 *
 *   localePath('mixed', 'jobs')            -> '/jobs/'
 *   localePath('bn', 'jobs/saudi-001')     -> '/bn/jobs/saudi-001/'
 *   localePath('en', '')                   -> '/en/'
 */
export function localePath(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  const prefix = lang === 'mixed' ? '' : `${lang}/`;
  return clean ? `/${prefix}${clean}/` : `/${prefix}`;
}

/** The same logical path in every language mode. */
export function alternates(path = ''): Record<Lang, string> {
  return {
    mixed: localePath('mixed', path),
    bn: localePath('bn', path),
    en: localePath('en', path),
  };
}

/** Strip a language prefix from a URL path and return the logical path. */
export function logicalPath(urlPath: string): { lang: Lang; path: string } {
  const clean = urlPath.replace(/^\/+/, '').replace(/\/+$/, '');
  if (clean === 'bn' || clean.startsWith('bn/')) {
    return { lang: 'bn', path: clean.slice(3) };
  }
  if (clean === 'en' || clean.startsWith('en/')) {
    return { lang: 'en', path: clean.slice(3) };
  }
  return { lang: 'mixed', path: clean };
}

/** hreflang value for the <link rel="alternate"> tags. */
export function hreflang(lang: Lang): string {
  if (lang === 'bn') return 'bn-BD';
  if (lang === 'en') return 'en';
  return 'x-default';
}
