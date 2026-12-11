/**
 * /api/admin — owner-only admin API (see api/_lib/handler.mjs).
 *
 * Deployed by Vercel as a serverless function next to the static site.
 * It is not part of the Astro build: deleting the `api/` folder removes
 * the admin API and the public static site keeps working unchanged.
 */
import { createAdminHandler } from './_lib/handler.mjs';

export default createAdminHandler();
