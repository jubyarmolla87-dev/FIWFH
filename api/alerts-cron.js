/**
 * /api/alerts-cron — daily job-alert digest sender (see
 * api/_lib/alerts/handler.mjs). Triggered by the Vercel Cron schedule in
 * vercel.json; `GET /api/alerts-cron?status=1` reports honestly whether
 * the free email service has been configured by the owner yet.
 *
 * Deployed by Vercel as a serverless function next to the static site,
 * like /api/admin. Deleting `api/` removes it and the site keeps working.
 */
import { createAlertsHandler } from './_lib/alerts/handler.mjs';

export default createAlertsHandler();
