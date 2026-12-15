/**
 * Date helpers. Everything here is pure and timezone-explicit so that the
 * static build, the tests and the CI rebuild all agree on what "today" is.
 */

const DAY_MS = 86_400_000;

/** Western digits → Bengali digits (০১২৩৪৫৬৭৮৯); other characters unchanged. */
export function toBnDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)] ?? d);
}

/** Returns YYYY-MM-DD for the given instant in the given IANA timezone. */
export function dateInZone(timeZone: string, date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** True when a YYYY-MM-DD string is a valid calendar date. */
export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Add (or subtract) whole days to a YYYY-MM-DD string. */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / DAY_MS);
}

/**
 * Days remaining until a deadline. The deadline day itself still counts, so a
 * deadline of today returns 0 and is not yet expired.
 */
export function daysLeft(deadline: string, timeZone: string, now: Date = new Date()): number {
  return daysBetween(dateInZone(timeZone, now), deadline);
}

/** A deadline is expired once the day after it has started in its timezone. */
export function isDeadlinePassed(
  deadline: string | undefined,
  timeZone: string,
  now: Date = new Date(),
): boolean {
  if (!deadline) return false;
  return daysLeft(deadline, timeZone, now) < 0;
}

const MONTHS_BN = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Human readable date. Bengali pages use Bengali digits consistently;
 * English pages keep Latin digits.
 */
export function formatDate(dateStr: string, lang: 'bn' | 'en'): string {
  if (!isValidDateString(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number) as [number, number, number];
  const month = lang === 'en' ? MONTHS_EN[m - 1] : MONTHS_BN[m - 1];
  const text = `${d} ${month} ${y}`;
  return lang === 'bn' ? toBnDigits(text) : text;
}

/** Latest of the given dates, ignoring undefined values. */
export function maxDate(...dates: (string | undefined)[]): string | undefined {
  return dates.filter((d): d is string => !!d).sort().at(-1);
}
