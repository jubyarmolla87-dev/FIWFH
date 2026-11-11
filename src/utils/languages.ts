import type { Lang } from '../data/site';
import {
  getLanguage,
  compareLanguages,
  type JobLanguage,
  type LanguageLevel,
} from '../data/languages.ts';
import { t } from '../i18n/ui.ts';

/** Display name of a language code in the current interface language. */
export function languageName(code: string, lang: Lang): string {
  const l = getLanguage(code);
  if (!l) return code.toUpperCase();
  if (lang === 'en') return l.nameEn;
  return l.nameBn;
}

const LEVEL_KEYS = {
  none: 'language.level.none',
  basic: 'language.level.basic',
  conversational: 'language.level.conversational',
  fluent: 'language.level.fluent',
  native: 'language.level.native',
  certified: 'language.level.certified',
} as const;

export function languageLevelLabel(level: LanguageLevel, lang: Lang): string {
  return t(lang, LEVEL_KEYS[level] ?? LEVEL_KEYS.basic);
}

/**
 * One chip's text, e.g. "জাপানি · N4" or "জার্মান · সার্টিফিকেটসহ".
 * A certificate name replaces the generic "certified" label because that is
 * exactly what the advertisement says (N4, B1, TOPIK 3).
 */
export function languageChipText(jobLanguage: JobLanguage, lang: Lang): string {
  const name = languageName(jobLanguage.code, lang);
  const detail =
    jobLanguage.level === 'certified' && jobLanguage.certificate
      ? jobLanguage.certificate
      : languageLevelLabel(jobLanguage.level, lang);
  return `${name} · ${detail}`;
}

/** Requirements, most demanding first. */
export function sortedLanguages(list: JobLanguage[] | undefined): JobLanguage[] {
  return [...(list ?? [])].sort(compareLanguages);
}

/** Everything a reader might type into search, in both languages. */
export function languageSearchText(list: JobLanguage[] | undefined): string {
  const parts: string[] = [];
  for (const jl of list ?? []) {
    const l = getLanguage(jl.code);
    if (!l) continue;
    parts.push(l.nameBn, l.nameEn, l.native, jl.certificate ?? '');
  }
  return parts.filter(Boolean).join(' ');
}
