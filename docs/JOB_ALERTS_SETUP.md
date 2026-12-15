# Job alerts — owner setup (one-time, everything free tier)

The visitor subscribe form and the daily digest sender are built. Subscriptions
are stored in Firestore (`alertSubscriptions`); the sender in
`api/alerts-cron` reads them with a service account and emails matches through
Resend. **Email sending stays honestly off until the three env vars below are
set** — the alerts page checks `/api/alerts-cron?status=1` and tells visitors
whether digests are flowing yet.

## Cost (free tiers used)

| Service | Free tier used | When it would cost |
|---|---|---|
| Resend (email) | 3,000 emails/month, 100/day | above that, paid plans start |
| Firestore (Spark) | subscriptions + reads are far below free quotas | high write volume only |
| Vercel Cron | daily cron on Hobby | — |

No card is needed for any of these free tiers as of the writing. If Resend's
free tier changes, the sender still works — it would just start costing.

## Steps

1. **Resend account + domain** (resend.com, free plan)
   - Create the account, then add the domain `fiwfhly.cv`.
   - Add the DNS records Resend shows (SPF/DKIM/DMARC TXT records) at the
     registrar — this is what lets mail come from your domain instead of
     being marked spam.
   - Create an API key (full-access is fine; it is server-only).

2. **Firebase service account** (project `fiwfh-e4486`)
   - Console → Project settings → Service accounts → Generate new private key.
   - The downloaded JSON goes into the Vercel env var below, whole. It is a
     secret: never commit it, never paste it into chat or docs.

3. **Vercel env vars** (Production; then redeploy)
   - `RESEND_API_KEY` — from step 1.
   - `ALERTS_FROM_EMAIL` — e.g. `FIWFH Alerts <alerts@fiwfhly.cv>`
     (must use the verified domain).
   - `FIREBASE_SERVICE_ACCOUNT_JSON` — the whole JSON from step 2 as one
     string value.
   - `CRON_SECRET` — any long random string you invent. Vercel Cron sends
     it automatically; manual test runs must send it as a Bearer token.

4. **Verify**
   - Visit `https://fiwfhly.cv/api/alerts-cron?status=1` →
     `{"armed":true,"missing":[]}`.
   - Subscribe on `/alerts/` with your own email and a country that
     has recent jobs, then trigger a run:
     `curl -H "Authorization: Bearer <CRON_SECRET>" https://fiwfhly.cv/api/alerts-cron`
   - The digest should arrive within a minute, with an unsubscribe link that
     works.

## Behaviour worth knowing

- One digest per subscriber per day (03:00 UTC cron), only jobs published on
  or after the subscription date, never the same job twice.
- A subscriber with no country/sector picked follows everything.
- There is **no double opt-in**: anyone who types an email gets subscribed.
  The unsubscribe link in every email works immediately (token-based), and
  the sender only ever sends FIWFH job digests — but if abuse appears,
  adding a confirmation step is the next improvement.
- Subscriptions are private: the security rules deny every client read;
  only the service-account sender can list them.
