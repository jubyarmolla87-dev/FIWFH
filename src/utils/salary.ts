import type { JobData } from '../content.config';
import { toBnDigits } from './dates.ts';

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

/** Approximate BDT line, only when the record carries a reviewed estimate. */
export function formatBdtEstimate(
  data: Pick<JobData, 'bdtEstimate'>,
  lang: 'bn' | 'en',
): string | null {
  if (!data.bdtEstimate) return null;
  const value = `≈ ৳${lang === 'bn' ? toBnDigits(formatAmount(data.bdtEstimate)) : formatAmount(data.bdtEstimate)}`;
  return lang === 'en' ? `${value} (approximate)` : `${value} (আনুমানিক)`;
}

/**
 * A salary may only be shown when the record carries reviewed evidence for the
 * figure. Missing evidence is never replaced by a guess; the UI shows
 * "Not stated" instead. This is a publication gate, not a formatting helper.
 */
export function hasPublishedSalaryEvidence(
  data: Pick<JobData, 'salaryMin' | 'salaryMax' | 'salaryEvidence'>,
): boolean {
  const hasFigure = data.salaryMin !== undefined || data.salaryMax !== undefined;
  if (!hasFigure) return false;
  return typeof data.salaryEvidence === 'string' && data.salaryEvidence.trim().length > 0;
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

/** Rough comparison value used only for the salary filter, never displayed. */
export function salarySortValue(data: JobData): number {
  return data.salaryMax ?? data.salaryMin ?? 0;
}
