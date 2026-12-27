import type { JobRecord } from './jobs.ts';
import { hasPublishedSalaryEvidence, formatAmount, currencySymbol, PREFIX_CURRENCIES, formatMonthlyBdt, bdtRangeText } from './salary.ts';
import { toBnDigits } from './dates.ts';

/**
 * Honest "typical" values derived from other published jobs, used only
 * where a job itself does not state a salary, education or experience level.
 * Every estimate is computed from real, evidence-backed sibling records and
 * is always labelled আনুমানিক / Estimated or সাধারণত / Usually, so it can
 * never be mistaken for this job's own stated figure.
 *
 * Salary estimates prefer the reviewed BDT estimates when records carry
 * them (country+sector, ≥3 samples); otherwise they fall back to the
 * dominant currency+period group at country+sector, then country, then
 * sector level. The fallback figure also carries the monthly BDT
 * conversion from the dated snapshot in src/data/exchange-rates.ts,
 * always labelled আনুমানিক / approximate.
 */
export interface SalaryGroup {
  currency: string;
  period: string;
  min: number;
  max: number;
  count: number;
}

export interface JobEstimates {
  bdtByCountrySector: Map<string, { min: number; max: number; count: number }>;
  salaryByCountrySector: Map<string, SalaryGroup>;
  salaryByCountry: Map<string, SalaryGroup>;
  educationBySector: Map<string, { bn: string; en: string; count: number }>;
  experienceLevelBySector: Map<string, { level: string; count: number }>;
}

const minSamples = 3;
function quantile(v:number[],q:number){const a=[...v].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.max(0,Math.round(q*(a.length-1))))];}

/**
 * Strip a leading missing-information prefix some records carry from their
 * authored text (e.g. "Qualification উল্লেখ নেই,; food safety জ্ঞান"), so
 * the reader sees the actual requirement, never the broken placeholder.
 * Returns '' when nothing remains after the prefix.
 */
export function cleanStatedText(text: string): string {
  return text
    .replace(/\s*\u2014\s*/g, ', ')
    .trim()
    .replace(/^(?:Qualification\s+)?(?:উল্লেখ নেই|তথ্য দেওয়া হয়নি|Not mentioned|Not stated)\s*[-\u2014:;।.,]*\s*/i, '')
    .trim();
}

function dominantGroup(groups: Map<string, SalaryGroup>): SalaryGroup | undefined {
  let best: SalaryGroup | undefined;
  for (const g of groups.values()) {
    if (!best || g.count > best.count) best = g;
  }
  return best && best.count >= minSamples ? best : undefined;
}

/*
 * Memoized by records-array identity (2026-12-22 deploy timeout fix).
 * JobDetail called this on every one of ~16,000 generated pages, each time
 * scanning all 8,000+ jobs. loadSite() now returns the same array for the
 * whole build, so the estimates are computed once and reused.
 */
const estimatesCache = new WeakMap<JobRecord[], JobEstimates>();

export function buildJobEstimates(records: JobRecord[]): JobEstimates {
  const cached = estimatesCache.get(records);
  if (cached) return cached;
  const result = computeJobEstimates(records);
  estimatesCache.set(records, result);
  return result;
}

function computeJobEstimates(records: JobRecord[]): JobEstimates {
  const pool = records.filter(
    (r) => r.data.status === 'published' && !r.data.demo && r.data.ownerApproved && r.data.verification !== 'C',
  );

  const bdtGroups = new Map<string, number[]>();
  const csGroups = new Map<string, Map<string, { mins: number[]; maxs: number[] }>>();
  const cGroups = new Map<string, Map<string, { mins: number[]; maxs: number[] }>>();
  const addTo = (
    map: Map<string, Map<string, { mins: number[]; maxs: number[] }>>,
    key: string,
    groupKey: string,
    min: number,
    max: number,
  ) => {
    const inner = map.get(key) ?? new Map();
    const cur = inner.get(groupKey) ?? { mins: [], maxs: [] };
    cur.mins.push(min);
    cur.maxs.push(max);
    inner.set(groupKey, cur);
    map.set(key, inner);
  };

  const educationCounts = new Map<string, Map<string, { bn: string; en: string; count: number }>>();
  const experienceCounts = new Map<string, Map<string, number>>();

  for (const r of pool) {
    const d = r.data;
    if (d.bdtEstimate) {
      const key = `${d.country}|${d.sector}`;
      const arr = bdtGroups.get(key) ?? [];
      arr.push(d.bdtEstimate);
      bdtGroups.set(key, arr);
    }
    if (hasPublishedSalaryEvidence(d) && d.currency && d.salaryMin !== undefined) {
      const groupKey = `${d.currency}|${d.salaryPeriod}`;
      const min = d.salaryMin;
      const max = d.salaryMax ?? d.salaryMin;
      addTo(csGroups, `${d.country}|${d.sector}`, groupKey, min, max);
      addTo(cGroups, d.country, groupKey, min, max);
    }
    if (d.education) {
      // Count only the cleaned requirement text, a record whose education
      // is just a missing-info prefix must never become the "typical" text.
      const bn = cleanStatedText(d.education.bn);
      const en = cleanStatedText(d.education.en);
      if (bn || en) {
        const bySector = educationCounts.get(d.sector) ?? new Map();
        const key = `${bn} ${en}`;
        const cur = bySector.get(key) ?? { bn, en, count: 0 };
        cur.count += 1;
        bySector.set(key, cur);
        educationCounts.set(d.sector, bySector);
      }
    }
    if (d.experienceLevel) {
      const bySector = experienceCounts.get(d.sector) ?? new Map();
      bySector.set(d.experienceLevel, (bySector.get(d.experienceLevel) ?? 0) + 1);
      experienceCounts.set(d.sector, bySector);
    }
  }

  const toGroups = (map: Map<string, Map<string, { mins: number[]; maxs: number[] }>>) => {
    const out = new Map<string, SalaryGroup>();
    for (const [key, inner] of map) {
      const byGroup = new Map<string, SalaryGroup>();
      for (const [groupKey, { mins, maxs }] of inner) {
        const [currency, period] = groupKey.split('|');
        byGroup.set(groupKey, {
          currency: currency ?? '',
          period: period ?? 'month',
          min: quantile(mins,0.25),
          max: quantile(maxs,0.75),
          count: mins.length,
        });
      }
      const best = dominantGroup(byGroup);
      if (best) out.set(key, best);
    }
    return out;
  };

  const bdtByCountrySector = new Map<string, { min: number; max: number; count: number }>();
  for (const [key, values] of bdtGroups) {
    if (values.length >= minSamples) {
      bdtByCountrySector.set(key, { min: quantile(values,0.25), max: quantile(values,0.75), count: values.length });
    }
  }

  const educationBySector = new Map<string, { bn: string; en: string; count: number }>();
  for (const [sector, byText] of educationCounts) {
    const best = [...byText.values()].sort((a, b) => b.count - a.count)[0];
    if (best && best.count >= minSamples) educationBySector.set(sector, best);
  }

  const experienceLevelBySector = new Map<string, { level: string; count: number }>();
  for (const [sector, byLevel] of experienceCounts) {
    const best = [...byLevel.entries()].sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] >= minSamples) experienceLevelBySector.set(sector, { level: best[0], count: best[1] });
  }

  return {
    bdtByCountrySector,
    salaryByCountrySector: toGroups(csGroups),
    salaryByCountry: toGroups(cGroups),
    educationBySector,
    experienceLevelBySector,
  };
}

const num = (n: number, lang: 'bn' | 'en') => {
  const text = formatAmount(n);
  return lang === 'bn' ? toBnDigits(text) : text;
};
const PERIOD_WORD = {
  bn: { month: 'মাস', year: 'বছর', day: 'দিন', hour: 'ঘণ্টা' },
  en: { month: 'month', year: 'year', day: 'day', hour: 'hour' },
} as const;

/**
 * Estimated salary text for a job that does not state one, from sibling
 * published jobs in the SAME country only (country+sector first, then
 * country). Another country's currency is never borrowed. Returns null
 * when the country has no evidenced group with enough samples.
 */
export function salaryEstimateText(job: JobRecord, estimates: JobEstimates, lang: 'bn' | 'en'): string | null {
  const d = job.data;
  const key = `${d.country}|${d.sector}`;
  const bdt = estimates.bdtByCountrySector.get(key);
  if (bdt) {
    // Reviewed sibling `bdtEstimate` values are monthly BDT equivalents.
    const r = bdtRangeText({ min: bdt.min, max: bdt.max }, lang);
    const range = r ? (r.lakh ? `${r.text} ${lang === 'bn' ? 'লাখ' : 'lakh'}` : r.text) : '';
    return lang === 'bn'
      ? `আনুমানিক: ৳${range}/মাস (একই দেশ ও কাজের ${bdt.count}টি চাকরির মাঝামাঝি range; এই চাকরিতে নির্দিষ্ট নেই)`
      : `Estimated: ৳${range}/month (middle range of ${bdt.count} same-country, same-sector jobs; not stated here)`;
  }
  const group = estimates.salaryByCountrySector.get(key); // sector-only: no country-wide range
  if (!group) return null;
  const sym = currencySymbol(group.currency);
  const rangeText = group.min === group.max ? num(group.min, lang) : `${num(group.min, lang)}–${num(group.max, lang)}`;
  const amount = PREFIX_CURRENCIES.has(group.currency.toUpperCase()) ? `${sym}${rangeText}` : `${rangeText} ${sym}`;
  const periodWord = PERIOD_WORD[lang][group.period as keyof (typeof PERIOD_WORD)['en']] ?? group.period;
  const monthlyBdt = formatMonthlyBdt(
    { salaryMin: group.min, salaryMax: group.max, currency: group.currency, salaryPeriod: group.period as 'month' | 'year' | 'day' | 'hour' },
    lang,
  );
  const base = lang === 'bn'
    ? `আনুমানিক: ${amount}/${periodWord} (একই দেশ ও কাজের ${group.count}টি চাকরির মাঝামাঝি range; এই চাকরিতে নির্দিষ্ট নেই)`
    : `Estimated: ${amount} per ${periodWord} (middle range of ${group.count} same-country, same-sector jobs; not stated here)`;
  return monthlyBdt ? `${base} · ${monthlyBdt}` : base;
}

const EXPERIENCE_LEVEL_LABEL = {
  bn: { entry: 'নতুনদের জন্য কাজ', mid: 'মাঝারি অভিজ্ঞতা লাগে', senior: 'অনেক অভিজ্ঞতা লাগে' },
  en: { entry: 'entry-level work', mid: 'mid-level experience', senior: 'senior experience' },
} as const;

const GENERIC_EDUCATION: Record<string, { bn: string; en: string }> = {
  healthcare: { bn: 'সাধারণত: স্বাস্থ্য বিষয়ে প্রশিক্ষণ বা সার্টিফিকেট লাগে', en: 'Usually: health training or a certificate is required' },
  nursing: { bn: 'সাধারণত: স্বাস্থ্য বিষয়ে প্রশিক্ষণ বা সার্টিফিকেট লাগে', en: 'Usually: health training or a certificate is required' },
  'it-technology': { bn: 'সাধারণত: প্রাসঙ্গিক ডিগ্রি বা সমমান লাগে', en: 'Usually: a relevant degree or equivalent is required' },
  engineering: { bn: 'সাধারণত: প্রাসঙ্গিক ডিগ্রি বা সমমান লাগে', en: 'Usually: a relevant degree or equivalent is required' },
};
const DEFAULT_GENERIC_EDUCATION = {
  bn: 'সাধারণত: নির্দিষ্ট শিক্ষা লাগে না',
  en: 'Usually: no specific education required',
};

/** Typical education for this sector when the job itself states none. */
export function typicalEducationText(job: JobRecord, estimates: JobEstimates, lang: 'bn' | 'en'): string {
  const mode = estimates.educationBySector.get(job.data.sector);
  if (mode) {
    const text = cleanStatedText(lang === 'bn' ? mode.bn : mode.en);
    if (text) return lang === 'bn' ? `সাধারণত: ${text}` : `Usually: ${text}`;
  }
  const generic = GENERIC_EDUCATION[job.data.sector] ?? DEFAULT_GENERIC_EDUCATION;
  return lang === 'bn' ? generic.bn : generic.en;
}

/** Typical experience for this sector when the job itself states none. */
export function typicalExperienceText(job: JobRecord, estimates: JobEstimates, lang: 'bn' | 'en'): string {
  const mode = estimates.experienceLevelBySector.get(job.data.sector);
  if (mode) {
    const label = EXPERIENCE_LEVEL_LABEL[lang][mode.level as keyof (typeof EXPERIENCE_LEVEL_LABEL)['en']];
    if (label) return lang === 'bn' ? `সাধারণত: ${label}` : `Usually: ${label}`;
  }
  return lang === 'bn'
    ? 'সাধারণত: প্রাসঙ্গিক অভিজ্ঞতা থাকলে ভালো'
    : 'Usually: relevant experience helps';
}
