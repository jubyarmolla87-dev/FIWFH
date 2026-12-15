/**
 * Exchange rates to Bangladeshi taka (BDT) — a dated snapshot, not a live feed.
 *
 * Source: ExchangeRate-API open endpoint (https://open.er-api.com/v6/latest/USD),
 * fetched 2026-12-15. Each value below is BDT per 1 unit of the currency
 * (BDT-per-USD divided by currency-per-USD), rounded to 4 decimal places.
 *
 * Refresh: re-fetch the endpoint, recompute, and update both the values and
 * EXCHANGE_RATES_AS_OF together. The UI always labels conversions
 * "আনুমানিক" / "estimated" — including when this snapshot goes stale
 * (see isExchangeRateStale) — because a snapshot rate is never exact.
 *
 * Monthly conversion assumptions (documented, applied in src/utils/salary.ts):
 *  - hour: stated hours/week from the job text when present, else 40/week,
 *    times 52/12 weeks per month
 *  - day: × 26 working days per month
 *  - week: × 52/12 (no published record uses a weekly period yet)
 *  - year: ÷ 12, month: × 1
 */
export const EXCHANGE_RATES_AS_OF = '2026-12-15';
export const EXCHANGE_RATE_SOURCE_URL = 'https://open.er-api.com/v6/latest/USD';

export const BDT_PER_UNIT: Record<string, number> = {
  AED: 33.9764,
  AUD: 80.641,
  BDT: 1,
  BHD: 331.8573,
  BND: 96.062,
  CAD: 86.5083,
  CNY: 18.6188,
  CZK: 5.4725,
  EUR: 134.185,
  GBP: 160.4604,
  GEL: 48.1819,
  JPY: 0.7714,
  KRW: 0.0942,
  KWD: 397.4073,
  MUR: 2.6626,
  MVR: 8.0776,
  MYR: 29.8966,
  NOK: 12.4248,
  NZD: 66.7968,
  OMR: 324.5235,
  PLN: 30.0373,
  QAR: 34.2798,
  SAR: 33.2742,
  SGD: 96.062,
  THB: 3.6632,
  USD: 124.7783,
};

export const MONTHLY_CONVERSION = {
  defaultHoursPerWeek: 40,
  daysPerMonth: 26,
  weeksPerMonth: 52 / 12,
} as const;

/** BDT per 1 unit of the given currency (any case), or null when not in the snapshot. */
export function bdtPerUnit(currency: string | undefined): number | null {
  if (!currency) return null;
  const value = BDT_PER_UNIT[currency.toUpperCase()];
  return typeof value === 'number' && value > 0 ? value : null;
}

/** True when the snapshot is older than maxAgeDays — display stays labelled either way. */
export function isExchangeRateStale(asOf: string, today: string, maxAgeDays = 30): boolean {
  const days = Math.round((Date.parse(today) - Date.parse(asOf)) / 86_400_000);
  return Number.isFinite(days) && days > maxAgeDays;
}
