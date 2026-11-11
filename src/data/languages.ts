/**
 * Languages that appear in job language requirements.
 *
 * Only languages that a real overseas advertisement could plausibly ask for
 * are listed. The list is deliberately small: it drives a filter, a homepage
 * section and per-job chips, so every entry has to earn its place.
 *
 * `native` is the language's own name — it is the same in every interface
 * language, which is what a reader who speaks it actually recognises.
 */
export interface Language {
  code: string;
  nameBn: string;
  nameEn: string;
  native: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', nameBn: 'ইংরেজি', nameEn: 'English', native: 'English' },
  { code: 'bn', nameBn: 'বাংলা', nameEn: 'Bengali', native: 'বাংলা' },
  { code: 'ar', nameBn: 'আরবি', nameEn: 'Arabic', native: 'العربية' },
  { code: 'ja', nameBn: 'জাপানি', nameEn: 'Japanese', native: '日本語' },
  { code: 'ko', nameBn: 'কোরিয়ান', nameEn: 'Korean', native: '한국어' },
  { code: 'zh', nameBn: 'চাইনিজ', nameEn: 'Chinese', native: '中文' },
  { code: 'de', nameBn: 'জার্মান', nameEn: 'German', native: 'Deutsch' },
  { code: 'pl', nameBn: 'পোলিশ', nameEn: 'Polish', native: 'Polski' },
  { code: 'ro', nameBn: 'রোমানিয়ান', nameEn: 'Romanian', native: 'Română' },
  { code: 'it', nameBn: 'ইতালিয়ান', nameEn: 'Italian', native: 'Italiano' },
  { code: 'es', nameBn: 'স্প্যানিশ', nameEn: 'Spanish', native: 'Español' },
  { code: 'fr', nameBn: 'ফরাসি', nameEn: 'French', native: 'Français' },
  { code: 'ms', nameBn: 'মালয়', nameEn: 'Malay', native: 'Bahasa Melayu' },
  { code: 'th', nameBn: 'থাই', nameEn: 'Thai', native: 'ไทย' },
  { code: 'he', nameBn: 'হিব্রু', nameEn: 'Hebrew', native: 'עברית' },
  { code: 'tr', nameBn: 'তুর্কি', nameEn: 'Turkish', native: 'Türkçe' },
  { code: 'ru', nameBn: 'রুশ', nameEn: 'Russian', native: 'Русский' },
  { code: 'hi', nameBn: 'হিন্দি', nameEn: 'Hindi', native: 'हिन्दी' },
  { code: 'ur', nameBn: 'উর্দু', nameEn: 'Urdu', native: 'اردو' },
  { code: 'ne', nameBn: 'নেপালি', nameEn: 'Nepali', native: 'नेपाली' },
  { code: 'si', nameBn: 'সিংহলি', nameEn: 'Sinhala', native: 'සිංහල' },
  { code: 'tl', nameBn: 'তাগালগ', nameEn: 'Tagalog', native: 'Tagalog' },
];

const BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function getLanguage(code: string): Language | undefined {
  return BY_CODE.get(code.toLowerCase());
}

/**
 * Requirement levels. `certified` carries a certificate name (N4, B1, TOPIK 3)
 * because that is how most overseas advertisements actually phrase it.
 */
export type LanguageLevel = 'none' | 'basic' | 'conversational' | 'fluent' | 'native' | 'certified';

export const LANGUAGE_LEVELS: LanguageLevel[] = [
  'none',
  'basic',
  'conversational',
  'fluent',
  'native',
  'certified',
];

/** A job's language requirement as written in the content file. */
export interface JobLanguage {
  code: string;
  level: LanguageLevel;
  certificate?: string;
  note?: { bn: string; en: string };
}

/**
 * Sort helper: most demanding first, so a job that needs fluent Japanese is
 * not buried under one that only asks for basic English.
 */
const LEVEL_WEIGHT: Record<LanguageLevel, number> = {
  native: 5,
  fluent: 4,
  conversational: 3,
  certified: 3,
  basic: 2,
  none: 1,
};

export function compareLanguages(a: JobLanguage, b: JobLanguage): number {
  return LEVEL_WEIGHT[b.level] - LEVEL_WEIGHT[a.level] || a.code.localeCompare(b.code);
}

/** Codes used by published jobs, most common first — drives the homepage. */
export function popularLanguages(codes: string[], limit = 8): { language: Language; count: number }[] {
  const counts = new Map<string, number>();
  for (const code of codes) counts.set(code, (counts.get(code) ?? 0) + 1);

  return [...counts.entries()]
    .map(([code, count]) => ({ language: getLanguage(code), count }))
    .filter((x): x is { language: Language; count: number } => Boolean(x.language))
    .sort((a, b) => b.count - a.count || a.language.nameEn.localeCompare(b.language.nameEn))
    .slice(0, limit);
}
