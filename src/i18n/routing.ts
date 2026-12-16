import type { Lang } from '../data/site';

/**
 * Site languages.
 *
 * Bengali is the default (Batch 43, 2026-12-15, owner decision): a visitor
 * with no stored preference who opens any English URL is taken to its
 * Bengali twin under `/bn/`. English URLs stay live at the root prefix
 * (`/jobs/` is the English jobs page) for readers who chose English — that
 * choice is remembered in localStorage (`fiwfh_lang`) and honoured on every
 * page. There is no third "bilingual" mode — v1.9.0 retired it so that no
 * page can render two interface languages at once.
 */
export const LANGS: Lang[] = ['en', 'bn'];

export const DEFAULT_LANG: Lang = 'bn';

/**
 * Where (if anywhere) a page load should redirect for language preference.
 * Pure mirror of the inline head script in MainLayout — keep both in sync
 * (tests/language-default.test.mjs pins the script markers).
 * `preferred` is the stored choice ('en' | 'bn' | null); unset means the
 * Bengali default. Returns the redirect target path or null to stay.
 */
export function defaultLanguageRedirect(pathname: string, preferred: string | null): string | null {
  if (/\/404\/?$/.test(pathname)) return null;
  const onBn = pathname === '/bn' || pathname.startsWith('/bn/');
  // Owner correction: an explicit /bn/ URL always opens Bengali — a stored
  // English preference never bounces a /bn/ link back to English. The
  // stored choice only decides where plain (non-/bn/) URLs land.
  if (onBn) return null;
  if (preferred === 'en') return null;
  return `/bn${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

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
