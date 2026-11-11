import type { JobData } from '../content.config';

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
export function formatSalary(
  data: Pick<JobData, 'salaryMin' | 'salaryMax' | 'currency' | 'salaryPeriod'>,
  lang: 'mixed' | 'bn' | 'en',
): string | null {
  const { salaryMin, salaryMax, currency, salaryPeriod } = data;
  if (salaryMin === undefined && salaryMax === undefined) return null;
  if (!currency) return null;

  const sym = currencySymbol(currency);
  let amount: string;
  if (salaryMin !== undefined && salaryMax !== undefined && salaryMax !== salaryMin) {
    amount = `${formatAmount(salaryMin)}–${formatAmount(salaryMax)} ${sym}`;
  } else {
    amount = `${formatAmount((salaryMin ?? salaryMax) as number)} ${sym}`;
  }

  const period = PERIOD_LABEL[salaryPeriod] ?? PERIOD_LABEL.month!;
  return lang === 'en' ? `${amount} ${period.en}` : `${amount} ${period.bn}`;
}

/** Approximate BDT line, only when the record carries a reviewed estimate. */
export function formatBdtEstimate(
  data: Pick<JobData, 'bdtEstimate'>,
  lang: 'mixed' | 'bn' | 'en',
): string | null {
  if (!data.bdtEstimate) return null;
  const value = `≈ ৳${formatAmount(data.bdtEstimate)}`;
  return lang === 'en' ? `${value} (approximate)` : `${value} (আনুমানিক)`;
}

/** Rough comparison value used only for the salary filter, never displayed. */
export function salarySortValue(data: JobData): number {
  return data.salaryMax ?? data.salaryMin ?? 0;
}
