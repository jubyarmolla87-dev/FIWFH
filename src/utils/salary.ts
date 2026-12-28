import type { JobData } from '../content.config';
import { toBnDigits } from './dates.ts';
import { bdtPerUnit, MONTHLY_CONVERSION } from '../data/exchange-rates.ts';

const SYMBOLS: Record<string, string> = {
  SAR: 'SAR',
  AED: 'AED',
  QAR: 'QAR',
  KWD: 'KWD',
  OMR: 'OMR',
  BHD: 'BHD',
  EUR: '€',
  USD: '$',
  PLN: 'PLN',
  RON: 'RON',
  JPY: '¥',
  KRW: '₩',
  MYR: 'RM',
  SGD: 'S$',
};

const PERIOD_LABEL: Record<string, { bn: string; en: string }> = {
  month: { bn: 'মাসিক', en: 'per month' },
  year: { bn: 'বাৎসরিক', en: 'per year' },
  week: { bn: 'সাপ্তাহিক', en: 'per week' },
  day: { bn: 'দৈনিক', en: 'per day' },
  hour: { bn: 'ঘণ্টাপ্রতি', en: 'per hour' },
};

export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount);
}

export function currencySymbol(code: string): string {
  return SYMBOLS[code.toUpperCase()] ?? code.toUpperCase();
}

/**
 * Render a salary range. Returns null when the advertisement did not state a
 * salary - we never invent numbers.
 */
/** Currency symbols written before the amount ($16, €16, ¥5000…). */
export const PREFIX_CURRENCIES = new Set(['USD', 'EUR', 'JPY', 'KRW', 'MYR', 'SGD']);

export function formatSalary(
  data: Pick<JobData, 'salaryMin' | 'salaryMax' | 'currency' | 'salaryPeriod'>,
  lang: 'bn' | 'en',
): string | null {
  const { salaryMin, salaryMax, currency, salaryPeriod } = data;
  if (salaryMin === undefined && salaryMax === undefined) return null;
  if (!currency) return null;

  const sym = currencySymbol(currency);
  const num = (n: number) => {
    const text = formatAmount(n);
    return lang === 'bn' ? toBnDigits(text) : text;
  };
  const place = (amountText: string) =>
    PREFIX_CURRENCIES.has(currency.toUpperCase()) ? `${sym}${amountText}` : `${amountText} ${sym}`;

  let amount: string;
  const minText = salaryMin !== undefined ? formatAmount(salaryMin) : null;
  const maxText = salaryMax !== undefined ? formatAmount(salaryMax) : null;
  if (minText !== null && maxText !== null && minText !== maxText) {
    // A range whose formatted ends coincide (e.g. 16–16.17 → "16–16") reads
    // as one figure, never as a broken range.
    amount = place(`${num(salaryMin as number)}–${num(salaryMax as number)}`);
  } else {
    amount = place(num((salaryMin ?? salaryMax) as number));
  }

  const period = PERIOD_LABEL[salaryPeriod] ?? PERIOD_LABEL.month!;
  return lang === 'en' ? `${amount} ${period.en}` : `${amount} ${period.bn}`;
}

export type MonthlyBdtData = Pick<
  JobData,
  'salaryMin' | 'salaryMax' | 'currency' | 'salaryPeriod' | 'bdtEstimate' | 'exchangeRate'
>;

/**
 * Multiplier from a stated salary period to a monthly amount.
 * Hourly uses the job's stated hours/week when known, else the documented
 * default in exchange-rates.ts (40h/week × 52/12). Daily uses 26 working
 * days/month. Yearly is ÷12. Weekly is ×52/12 (no published record uses it
 * yet, but conversion is supported).
 */
export function monthlyMultiplier(period: string | undefined, hoursPerWeek?: number): number {
  switch ((period ?? 'month').toLowerCase()) {
    case 'year':
      return 1 / 12;
    case 'week':
      return MONTHLY_CONVERSION.weeksPerMonth;
    case 'day':
      return MONTHLY_CONVERSION.daysPerMonth;
    case 'hour': {
      const valid =
        typeof hoursPerWeek === 'number' && Number.isFinite(hoursPerWeek) && hoursPerWeek > 0 && hoursPerWeek <= 168
          ? hoursPerWeek
          : MONTHLY_CONVERSION.defaultHoursPerWeek;
      return valid * MONTHLY_CONVERSION.weeksPerMonth;
    }
    default:
      return 1;
  }
}

/**
 * Hours/week stated in a contract note ("40 hours per week", "সপ্তাহে 40
 * ঘণ্টা"), upper end of a stated range. Returns undefined when nothing is
 * stated, so hourly→monthly conversion falls back to the documented default.
 */
export function hoursPerWeekFromContractNote(
  note: { bn: string; en: string } | null | undefined,
): number | undefined {
  if (!note) return undefined;
  const text = `${note.en ?? ''} ${note.bn ?? ''}`;
  const match =
    text.match(/(\d+(?:\.\d+)?)\s*(?:–|-|to)\s*(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ঘণ্টা)[^.]{0,30}?(?:per week|a week|weekly|সপ্তাহে|প্রতি সপ্তাহে)/i) ??
    text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ঘণ্টা)[^.]{0,30}?(?:per week|a week|weekly|সপ্তাহে|প্রতি সপ্তাহে)/i);
  if (!match) return undefined;
  const value = Number(match[2] ?? match[1]);
  return Number.isFinite(value) && value > 0 && value <= 168 ? value : undefined;
}

export interface MonthlyBdtFigures {
  min?: number;
  max?: number;
}

/**
 * Monthly BDT amount(s) for a salary, converted with the dated snapshot in
 * src/data/exchange-rates.ts (a per-record reviewed `exchangeRate`, when the
 * record carries one, takes precedence). A reviewed monthly `bdtEstimate` is
 * the fallback when the currency is not in the snapshot. Returns null when
 * the salary currency/period cannot be converted, never a guess.
 * A BDT monthly salary needs no conversion and returns null (no duplicate).
 */
export function monthlyBdtFigures(data: MonthlyBdtData, hoursPerWeek?: number): MonthlyBdtFigures | null {
  const period = (data.salaryPeriod ?? 'month').toLowerCase();
  const currency = data.currency?.toUpperCase();
  if (currency === 'BDT' && period === 'month') return null;

  const rate =
    typeof data.exchangeRate === 'number' && data.exchangeRate > 0
      ? data.exchangeRate
      : bdtPerUnit(currency);
  if (rate === null) {
    if (data.bdtEstimate && data.bdtEstimate > 0) return { min: data.bdtEstimate, max: data.bdtEstimate };
    return null;
  }
  if (data.salaryMin === undefined && data.salaryMax === undefined) {
    if (data.bdtEstimate && data.bdtEstimate > 0) return { min: data.bdtEstimate, max: data.bdtEstimate };
    return null;
  }
  const multiplier = monthlyMultiplier(period, hoursPerWeek);
  const convert = (amount: number) => Math.round(amount * multiplier * rate);
  return {
    min: data.salaryMin !== undefined ? convert(data.salaryMin) : undefined,
    max: data.salaryMax !== undefined ? convert(data.salaryMax) : undefined,
  };
}

/** 247414 → "2.47" (lakh, 2dp, trailing zeros trimmed). */
export function lakhText(amount: number): string {
  const v = Math.round((amount / 100000) * 100) / 100;
  return v.toFixed(2).replace(/\.?0+$/, '');
}

/**
 * Range text for a monthly BDT figure pair. At or above one lakh the amount
 * is rounded and shown in lakh ("২.৪৭ লাখ" / "2.47 lakh"), the owner spec
 * forbids the full-digit form there. Below one lakh the exact grouped
 * figure stays. Returns { text, lakh } so callers add the unit word once.
 */
export function bdtRangeText(
  figures: MonthlyBdtFigures,
  lang: 'bn' | 'en',
): { text: string; lakh: boolean } | null {
  if (figures.min === undefined && figures.max === undefined) return null;
  const max = figures.max ?? figures.min ?? 0;
  const loc = (s: string) => (lang === 'bn' ? toBnDigits(s) : s);
  if (max >= 100000) {
    const parts = [figures.min, figures.max].filter((v) => v !== undefined) as number[];
    const uniq = [...new Set(parts.map((p) => lakhText(p)))];
    return { text: loc(uniq.join('–')), lakh: true };
  }
  const num = (n: number) => loc(formatAmount(n));
  if (figures.min !== undefined && figures.max !== undefined) {
    const t = formatAmount(figures.min) === formatAmount(figures.max) ? num(figures.min) : `${num(figures.min)}–${num(figures.max)}`;
    return { text: t, lakh: false };
  }
  return { text: num((figures.min ?? figures.max) as number), lakh: false };
}

/**
 * "≈ ৳২.৪৭ লাখ/মাস (আনুমানিক)" / "≈ ৳2.47 lakh/month (approximate)".
 * Always labelled approximate/আনুমানিক, also when the snapshot in
 * exchange-rates.ts is fresh, because a snapshot rate and any
 * period→monthly assumption are never exact.
 */
export function formatMonthlyBdt(
  data: MonthlyBdtData,
  lang: 'bn' | 'en',
  hoursPerWeek?: number,
): string | null {
  const figures = monthlyBdtFigures(data, hoursPerWeek);
  const r = figures ? bdtRangeText(figures, lang) : null;
  if (!r) return null;
  if (lang === 'en') return r.lakh ? `≈ ৳${r.text} lakh/month (approximate)` : `≈ ৳${r.text}/month (approximate)`;
  return r.lakh ? `≈ ৳${r.text} লাখ/মাস (আনুমানিক)` : `≈ ৳${r.text}/মাস (আনুমানিক)`;
}

/**
 * Approximate BDT line, only when the record carries a reviewed estimate.
 * Kept for compatibility; new UI uses formatMonthlyBdt, which always shows
 * a monthly figure.
 */
export function formatBdtEstimate(
  data: Pick<JobData, 'bdtEstimate'>,
  lang: 'bn' | 'en',
): string | null {
  if (!data.bdtEstimate) return null;
  const converted = formatMonthlyBdt({ bdtEstimate: data.bdtEstimate } as MonthlyBdtData, lang);
  if (converted) return converted;
  const value = `≈ ৳${lang === 'bn' ? toBnDigits(formatAmount(data.bdtEstimate)) : formatAmount(data.bdtEstimate)}`;
  return lang === 'en' ? `${value} (approximate)` : `${value} (আনুমানিক)`;
}

/**
 * A structured salary figure on the record is the salary stated for the job:
 * it is shown as-is everywhere, and a labelled estimate is used only when no
 * figure exists at all. (AdSense audit 2026-12-28: gating display on the
 * separate evidence string made pages show an estimate at the top while the
 * summary stated a different salary below, a visible contradiction.)
 */
export function hasPublishedSalaryEvidence(
  data: Pick<JobData, 'salaryMin' | 'salaryMax' | 'salaryEvidence'>,
): boolean {
  return data.salaryMin !== undefined || data.salaryMax !== undefined;
}

export interface SalaryFilterData {
  currency?: string;
  salaryPeriod?: string;
  salaryMin?: number;
  salaryMax?: number;
}

/**
 * Salary filter gate. Different periods are never compared as equal values,
 * a missing maximum is not treated as zero, and a missing bound is not a
 * reason to silently drop a job that meets the stated criterion.
 */
export function salaryMatchesFilter(
  data: SalaryFilterData,
  currency: string,
  period: string,
  min: number | null,
  max: number | null,
): boolean {
  if (period && data.salaryPeriod !== period) return false;
  if (!currency) return true;
  if (data.currency !== currency) return false;
  const lower = data.salaryMin !== undefined ? data.salaryMin : data.salaryMax;
  const upper = data.salaryMax !== undefined ? data.salaryMax : data.salaryMin;
  if (min !== null && lower !== undefined && lower < min) return false;
  if (max !== null && upper !== undefined && upper > max) return false;
  return true;
}

/**
 * Monthly BDT value used by the jobs-list salary-range filter and salary
 * sort: the highest stated figure (max, else min) converted to monthly BDT.
 * Null when there is no published salary evidence or the figure cannot be
 * converted, the filter shows those jobs under an explicit "not stated"
 * option instead of guessing a range for them. A BDT monthly salary needs
 * no conversion, so it is returned directly (monthlyBdtFigures returns null
 * there only to avoid a duplicate display line).
 */
export function monthlyBdtFilterValue(
  data: MonthlyBdtData & Pick<JobData, 'salaryEvidence'>,
  hoursPerWeek?: number,
): number | null {
  if (!hasPublishedSalaryEvidence(data)) return null;
  const period = (data.salaryPeriod ?? 'month').toLowerCase();
  if (data.currency?.toUpperCase() === 'BDT' && period === 'month') {
    return data.salaryMax ?? data.salaryMin ?? null;
  }
  const figures = monthlyBdtFigures(data, hoursPerWeek);
  return figures?.max ?? figures?.min ?? null;
}

/** Rough comparison value used only for the salary filter, never displayed. */
export function salarySortValue(data: JobData): number {
  return data.salaryMax ?? data.salaryMin ?? 0;
}
