/**
 * Digest email construction + sending for the alert sender.
 *
 * Sending uses the Resend REST API (free tier: 3,000 emails/month and
 * 100/day at the time of writing — see docs/JOB_ALERTS_SETUP.md) with a
 * plain fetch, so no SDK dependency is added. The API key and the
 * verified sender address live only in server environment variables.
 *
 * Every digest carries a working unsubscribe link (subscription id +
 * token) — that is a hard requirement of this module, not a nicety.
 */
import { unsubscribePath } from './matching.mjs';

const COPY = {
  bn: {
    subject: (n) => `FIWFH: ${n}টি নতুন চাকরি আপনার পছন্দের সঙ্গে মিলেছে`,
    heading: 'আপনার পছন্দের সঙ্গে মিলেছে এমন নতুন চাকরি',
    intro: 'আপনি যে দেশ বা কাজের ধরন বেছে রেখেছেন, তার সঙ্গে মিলে নতুন এই চাকরিগুলো publish হয়েছে:',
    deadline: 'শেষ তারিখ',
    viewAll: 'সব চাকরি দেখুন',
    why: 'আপনি FIWFH job alert-এ subscribe করেছেন বলে এই email পাচ্ছেন।',
    unsubscribe: 'Alert বন্ধ করুন',
  },
  en: {
    subject: (n) => `FIWFH: ${n} new job${n === 1 ? '' : 's'} match your alerts`,
    heading: 'New jobs matching your picks',
    intro: 'These new jobs match the country or job category you chose:',
    deadline: 'Deadline',
    viewAll: 'View all jobs',
    why: 'You receive this email because you subscribed to FIWFH job alerts.',
    unsubscribe: 'Unsubscribe from alerts',
  },
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildDigestEmail(subscription, jobs, { siteUrl = 'https://fiwfhly.cv' } = {}) {
  const lang = subscription?.lang === 'en' ? 'en' : 'bn';
  const copy = COPY[lang];
  const base = String(siteUrl).replace(/\/+$/, '');
  const prefix = lang === 'bn' ? '/bn' : '';
  const jobUrl = (id) => `${base}${prefix}/jobs/${id}/`;
  const unsubscribeUrl = `${base}${unsubscribePath(lang, subscription.id, subscription.token)}`;

  const items = jobs.map((job) => ({
    title: lang === 'en' ? job.titleEn : job.titleBn,
    url: jobUrl(job.id),
    deadline: job.deadline ?? null,
  }));

  const subject = copy.subject(items.length);
  const lines = items.map((item) => {
    const deadline = item.deadline ? ` (${copy.deadline}: ${item.deadline})` : '';
    return `- ${item.title}${deadline}\n  ${item.url}`;
  });
  const text = [
    copy.heading,
    '',
    copy.intro,
    '',
    ...lines,
    '',
    `${copy.viewAll}: ${base}${prefix}/jobs/`,
    '',
    copy.why,
    `${copy.unsubscribe}: ${unsubscribeUrl}`,
    '',
  ].join('\n');

  const htmlItems = items
    .map((item) => {
      const deadline = item.deadline
        ? ` <span>(${escapeHtml(copy.deadline)}: ${escapeHtml(item.deadline)})</span>`
        : '';
      return `<li><a href="${escapeHtml(item.url)}">${escapeHtml(item.title)}</a>${deadline}</li>`;
    })
    .join('');
  const html = [
    `<p><strong>${escapeHtml(copy.heading)}</strong></p>`,
    `<p>${escapeHtml(copy.intro)}</p>`,
    `<ul>${htmlItems}</ul>`,
    `<p><a href="${escapeHtml(`${base}${prefix}/jobs/`)}">${escapeHtml(copy.viewAll)}</a></p>`,
    `<p>${escapeHtml(copy.why)}<br><a href="${escapeHtml(unsubscribeUrl)}">${escapeHtml(copy.unsubscribe)}</a></p>`,
  ].join('\n');

  return { subject, text, html, unsubscribeUrl };
}

/** Send one digest through the Resend REST API. Throws on any non-2xx. */
export async function sendViaResend({ apiKey, from, email, fetchImpl = fetch }) {
  const res = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
    }),
  });
  if (!res.ok) throw new Error(`resend-failed:${res.status}`);
  return res.json().catch(() => ({}));
}
