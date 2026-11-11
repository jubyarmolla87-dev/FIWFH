/**
 * Editorial policy constants.
 * Kept in a dependency-free module so they can be unit tested with plain Node.
 */

/** Jobs without a published deadline must be re-checked within this many days. */
export const REVIEW_INTERVAL_DAYS = 7;

/** How many jobs are shown on the homepage "latest jobs" block. */
export const HOME_LATEST_COUNT = 6;

/** How many jobs are shown per page in the directory. */
export const JOBS_PAGE_SIZE = 12;

/** Default operational timezone. */
export const OPERATIONAL_TIMEZONE = 'Asia/Dhaka';
