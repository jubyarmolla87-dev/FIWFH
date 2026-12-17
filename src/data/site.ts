/**
 * Central site configuration.
 * Every page reads brand, contact and stage information from here so that a
 * future rename or domain change only requires editing this one file.
 */

const env = import.meta.env;

/**
 * `VERCEL_ENV` is injected by `astro.config.mjs` (`vite.define`), because Vite
 * only exposes `PUBLIC_`-prefixed variables through `import.meta.env`. It is
 * `production` on a production deployment, `preview` on a preview deployment
 * and an empty string everywhere else (local dev, CI, tests).
 */
declare const __VERCEL_ENV__: string;

export type Lang = 'en' | 'bn';

export const SITE = {
  /** Short brand used in the logo and titles. */
  brand: 'FIWFH',
  /** Bengali reading of the brand, used next to the wordmark. */
  brandBn: 'ফিউফ',
  fullName: 'Foreign International WorkFinder Hub',
  fullNameBn: 'ফরেন ইন্টারন্যাশনাল ওয়ার্কফাইন্ডার হাব',

  taglineBn: 'বিদেশে চাকরি খোঁজা এখন সহজ ও সম্পূর্ণ ফ্রি।',
  taglineEn: 'Finding overseas work is now simple and completely free.',

  descriptionBn:
    'বাংলাদেশিদের জন্য যাচাই করা বিদেশের চাকরি — বেতন, যোগ্যতা, আবেদনের শেষ তারিখ ও মূল সোর্স এক জায়গায়। সম্পূর্ণ ফ্রি, আমরা agency না।',
  descriptionEn:
    'Find overseas job details, salaries, requirements, application procedures and verification evidence in one place.',

  email: env.PUBLIC_CONTACT_EMAIL ?? 'fiwfhly@gmail.com',
  contactFormUrl: env.PUBLIC_CONTACT_FORM_URL ?? '',
  reportFormUrl: env.PUBLIC_REPORT_FORM_URL ?? '',
  analyticsToken: env.PUBLIC_CF_ANALYTICS_TOKEN ?? '',
  /** Public GA4 measurement ID (not a secret). */
  ga4MeasurementId: env.PUBLIC_GA4_MEASUREMENT_ID ?? 'G-MH19HFP8FF',

  locale: 'bn-BD',
  timezone: 'Asia/Dhaka',
} as const;

/**
 * Build stage flags. Safe defaults = preview, demo on, indexing off.
 *
 * Precedence: an explicit `PUBLIC_SITE_STAGE` always wins, then the platform's
 * own signal (`VERCEL_ENV`, injected at build time by `astro.config.mjs`), then
 * preview. Vercel sets `VERCEL_ENV=production` only for a production
 * deployment, so a preview deployment of the same commit stays noindex without
 * anyone having to remember a second variable.
 */
export const STAGE = env.PUBLIC_SITE_STAGE ?? (__VERCEL_ENV__ === 'production' ? 'launch' : 'preview');
export const IS_PREVIEW = STAGE !== 'launch';
/* Safe default: production must never expose demo fixtures. Local/preview work
   that needs them must opt in explicitly with PUBLIC_DEMO_MODE=true. */
export const DEMO_MODE = (env.PUBLIC_DEMO_MODE ?? 'false') !== 'false';
export const INDEXING_ENABLED =
  (env.PUBLIC_INDEXING_ENABLED ?? (IS_PREVIEW ? 'false' : 'true')) === 'true';
/**
 * Public base URL. It must match the host the site is actually served from,
 * because it feeds canonical URLs, hreflang, Open Graph and the RSS feed.
 * The live deployment is on Vercel; set PUBLIC_SITE_URL when that changes
 * (for example when a custom domain is connected). Primary host is
 * fiwfhly.cv; fiwfh.vercel.app remains a working secondary domain serving
 * the same build (its pages canonicalise to the primary).
 */
export const SITE_URL = (env.PUBLIC_SITE_URL ?? 'https://fiwfhly.cv').replace(/\/$/, '');

/** Internal policy constants. */
export const POLICY = {
  /** Jobs without a published deadline must be re-checked within this many days. */
  reviewIntervalDays: 7,
  /** A job whose review date has passed is hidden from active listings. */
  hideWhenReviewOverdue: true,
} as const;
