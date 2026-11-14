import type { Lang } from '../data/site';

/**
 * Site languages.
 *
 * English is the default and lives at the site root, so `/jobs/` is the English
 * jobs page. Bengali keeps its prefix: `/bn/jobs/`. There is no third
 * "bilingual" mode any more — v1.9.0 retired it so that no page can render two
 * interface languages at once.
 */
export const LANGS: Lang[] = ['en', 'bn'];

export const DEFAULT_LANG: Lang = 'en';

export const LANG_LABELS: Record<Lang, { short: string; long: string }> = {
  en: { short: 'English', long: 'English' },
  bn: { short: 'বাংলা', long: 'বাংলা (Bengali)' },
};

/**
 * Build a URL for a logical path in a given language.
 * Logical paths never contain a language prefix and never contain a trailing slash.
 *
 *   localePath('en', 'jobs')            -> '/jobs/'
 *   localePath('en', '')                -> '/'
 *   localePath('bn', 'jobs/saudi-001')  -> '/bn/jobs/saudi-001/'
 */
export function localePath(lang: Lang, path = ''): string {
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
  const prefix = lang === 'en' ? '' : `${lang}/`;
  return clean ? `/${prefix}${clean}/` : `/${prefix}`;
}

/** The same logical path in every language. */
export function alternates(path = ''): Record<Lang, string> {
  return {
    en: localePath('en', path),
    bn: localePath('bn', path),
  };
}

/** Strip a language prefix from a URL path and return the logical path. */
export function logicalPath(urlPath: string): { lang: Lang; path: string } {
  const clean = urlPath.replace(/^\/+/, '').replace(/\/+$/, '');
  if (clean === 'bn' || clean.startsWith('bn/')) {
    return { lang: 'bn', path: clean.slice(3) };
  }
  return { lang: 'en', path: clean };
}

/** hreflang value for the <link rel="alternate"> tags. */
export function hreflang(lang: Lang): string {
  return lang === 'bn' ? 'bn-BD' : 'en';
}
