/**
 * Job-alert digest sender (Vercel function behind /api/alerts-cron).
 *
 * Flow: fetch the public jobs feed (`/alerts-feed.json` on the live site),
 * read active `alertSubscriptions` from Firestore with the service
 * account, match each subscriber against genuinely new jobs, send ONE
 * digest email per subscriber through Resend (free tier), then record
 * the emailed job ids on the subscription so a job is never emailed
 * twice. Unsubscribed/inactive subscriptions are never emailed.
 *
 * Armed state: the sender needs three server env vars —
 * `RESEND_API_KEY`, `ALERTS_FROM_EMAIL` (a verified-domain address) and
 * `FIREBASE_SERVICE_ACCOUNT_JSON`. Until the owner sets them the handler
 * answers honestly: `?status=1` reports `{armed:false, missing:[...]}`
 * (variable names only) and a run returns 503 without sending anything.
 * Setup steps: docs/JOB_ALERTS_SETUP.md. Cost on the free tiers: zero.
 *
 * `?status=1` is open (it leaks only which variable names are missing).
 * An actual run requires `CRON_SECRET` when that env var is set — Vercel
 * Cron sends it automatically as a Bearer token.
 */
import { parseServiceAccount, getAccessToken, listSubscriptions, patchSubscription } from './firestore-rest.mjs';
import { newJobsForSubscription } from './matching.mjs';
import { buildDigestEmail, sendViaResend } from './mailer.mjs';

const REQUIRED_ENV = ['RESEND_API_KEY', 'ALERTS_FROM_EMAIL', 'FIREBASE_SERVICE_ACCOUNT_JSON'];
const DEFAULT_FEED_URL = 'https://fiwfhly.cv/alerts-feed.json';
const DEFAULT_SITE_URL = 'https://fiwfhly.cv';
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const MAX_SENT_IDS_STORED = 300;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'private, no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(body);
}

export function missingAlertEnv(env) {
  return REQUIRED_ENV.filter((name) => !(typeof env?.[name] === 'string' && env[name].trim() !== ''));
}

export function createAlertsHandler(deps = {}) {
  const env = deps.env ?? process.env;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const listImpl = deps.listSubscriptions ?? listSubscriptions;
  const patchImpl = deps.patchSubscription ?? patchSubscription;
  const sendImpl = deps.sendViaResend ?? sendViaResend;
  const tokenImpl = deps.getAccessToken ?? getAccessToken;
  const parseImpl = deps.parseServiceAccount ?? parseServiceAccount;

  return async function alertsHandler(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'https://fiwfhly.cv');
      const missing = missingAlertEnv(env);

      if (url.searchParams.get('status') === '1') {
        sendJson(res, 200, { armed: missing.length === 0, missing });
        return;
      }

      const cronSecret = typeof env.CRON_SECRET === 'string' ? env.CRON_SECRET.trim() : '';
      if (cronSecret && (req.headers?.authorization ?? '') !== `Bearer ${cronSecret}`) {
        sendJson(res, 401, { error: 'unauthorized' });
        return;
      }

      if (missing.length > 0) {
        sendJson(res, 503, { armed: false, missing, error: 'alerts-not-configured' });
        return;
      }

      let serviceAccount;
      try {
        serviceAccount = parseImpl(env.FIREBASE_SERVICE_ACCOUNT_JSON);
      } catch {
        sendJson(res, 500, { error: 'bad-service-account' });
        return;
      }

      const feedUrl = env.ALERTS_FEED_URL || DEFAULT_FEED_URL;
      const feedRes = await fetchImpl(feedUrl);
      if (!feedRes.ok) throw new Error(`feed-failed:${feedRes.status}`);
      const feed = await feedRes.json();
      const jobs = Array.isArray(feed?.jobs) ? feed.jobs : [];

      const accessToken = await tokenImpl(serviceAccount, fetchImpl);
      const subscriptions = await listImpl({
        projectId: serviceAccount.projectId,
        accessToken,
        fetchImpl,
      });

      const siteUrl = env.ALERTS_SITE_URL || DEFAULT_SITE_URL;
      let checked = 0;
      let sent = 0;
      let failed = 0;
      let skipped = 0;

      for (const sub of subscriptions) {
        if (sub.active !== true) continue;
        checked += 1;
        const email = typeof sub.email === 'string' ? sub.email.trim().toLowerCase() : '';
        if (!EMAIL_RE.test(email) || !sub.token || !sub.id) {
          skipped += 1;
          continue;
        }
        const fresh = newJobsForSubscription(sub, jobs);
        if (fresh.length === 0) {
          skipped += 1;
          continue;
        }
        try {
          const digest = buildDigestEmail({ ...sub, email }, fresh, { siteUrl });
          await sendImpl({
            apiKey: env.RESEND_API_KEY,
            from: env.ALERTS_FROM_EMAIL,
            email: { to: email, subject: digest.subject, text: digest.text, html: digest.html },
            fetchImpl,
          });
          const sentIds = [...new Set([...(Array.isArray(sub.sentJobIds) ? sub.sentJobIds : []), ...fresh.map((j) => j.id)])].slice(
            -MAX_SENT_IDS_STORED,
          );
          await patchImpl({
            projectId: serviceAccount.projectId,
            accessToken,
            id: sub.id,
            fields: { sentJobIds: sentIds, updatedAt: new Date().toISOString() },
            fetchImpl,
          });
          sent += 1;
        } catch {
          // One bad address/provider hiccup must not stop the digest run;
          // the job ids are NOT recorded, so a later run retries them.
          failed += 1;
        }
      }

      sendJson(res, 200, { armed: true, checked, sent, failed, skipped, jobsInFeed: jobs.length });
    } catch (error) {
      sendJson(res, 500, { error: 'alerts-run-failed', detail: String(error?.message ?? error).slice(0, 120) });
    }
  };
}
