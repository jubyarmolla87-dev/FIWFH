/**
 * Community channel configuration.
 *
 * This is the single source of truth for the official FIWFH community links.
 * The owner supplied four real URLs on 2026-11-21:
 *  - Telegram Official Channel  https://t.me/fiwfhofficial
 *  - WhatsApp Official Channel https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z
 *  - WhatsApp Community        https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3
 *  - Telegram Discussion Group https://t.me/+VO3bXku2SJVkYTll
 *
 * All four are official URLs supplied by the owner. No other group is implied.
 *
 * Only https URLs on the allowlist below can become Join buttons. The allowlist
 * includes `wa.me` and `chat.whatsapp.com` for WhatsApp invites, `t.me` for
 * Telegram, plus the apex `whatsapp.com` host because the official WhatsApp
 * Channel lives at `whatsapp.com/channel/<id>`. That last host is wider than a
 * bare invite domain, so it is flagged for owner review in the Batch 10 audit.
 * `npm test` rejects every other host, so a typo or redirector cannot ship.
 *
 * The four URLs themselves live in `src/data/admin-settings.ts`, which the
 * owner edits through /admin/ (no code change needed). The defaults
 * committed there are the same owner-supplied invites listed above.
 */
import { ADMIN_SETTINGS } from './admin-settings.ts';

export interface CommunityChannel {
  id: 'whatsapp' | 'whatsapp-community' | 'telegram' | 'telegram-group';
  /** Real invite URL, or null while the channel does not exist. */
  url: string | null;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  /** Button label shown when a real URL is configured. */
  joinLabelEn: string;
  joinLabelBn: string;
  /** Date the URL was checked by the owner. */
  lastCheckedAt: string | null;
  /** What the channel will be used for, shown as a short honest list. */
  purposeEn: string[];
  purposeBn: string[];
}

export const ALLOWED_COMMUNITY_HOSTS = ['wa.me', 'chat.whatsapp.com', 'whatsapp.com', 't.me'] as const;

/**
 * A hostname alone is not enough: `https://whatsapp.com/` (the marketing site)
 * or `https://t.me/` would open the wrong destination and still pass a
 * host-only check. Each host therefore also has to carry an invite-shaped path.
 * `whatsapp.com` is the widest host, so it is pinned to `/channel/<id>` — that
 * is the only form the official WhatsApp Channel uses.
 */
const ALLOWED_COMMUNITY_PATHS: Record<(typeof ALLOWED_COMMUNITY_HOSTS)[number], RegExp> = {
  'wa.me': /^\/\d{6,}$/,
  'chat.whatsapp.com': /^\/[A-Za-z0-9]{6,}$/,
  'whatsapp.com': /^\/channel\/[A-Za-z0-9]{6,}$/,
  't.me': /^\/[A-Za-z0-9_+\-]{3,}$/,
};

export const COMMUNITY_CHANNELS: CommunityChannel[] = [
  {
    id: 'telegram',
    url: ADMIN_SETTINGS.communityUrls.telegram,
    nameEn: 'FIWFH Official Channel',
    nameBn: 'FIWFH অফিসিয়াল চ্যানেল',
    descriptionEn:
      'Official announcements about new verified jobs, guides and corrections. Read-only updates — no job applications or personal messages.',
    descriptionBn:
      'নতুন যাচাইকৃত চাকরি, গাইড ও সংশোধনী নিয়ে অফিসিয়াল ঘোষণা। শুধু পড়ার জন্য আপডেট — চাকরির আবেদন বা ব্যক্তিগত বার্তা নয়।',
    joinLabelEn: 'Open Telegram channel',
    joinLabelBn: 'Telegram চ্যানেল খুলুন',
    lastCheckedAt: '2026-11-21',
    purposeEn: [
      'Official announcements from FIWFH',
      'New guides and corrections to listings',
      'No direct messages, no job applications',
    ],
    purposeBn: [
      'FIWFH-এর অফিসিয়াল ঘোষণা',
      'নতুন গাইড ও বিজ্ঞপ্তির সংশোধনী',
      'সরাসরি মেসেজ নেই, চাকরির আবেদন নেই',
    ],
  },
  {
    id: 'whatsapp',
    url: ADMIN_SETTINGS.communityUrls.whatsapp,
    nameEn: 'FIWFH WhatsApp Channel',
    nameBn: 'FIWFH WhatsApp চ্যানেল',
    descriptionEn:
      'Official WhatsApp channel for short updates, scam warnings and links to new verified listings. Broadcasting only.',
    descriptionBn:
      'সংক্ষিপ্ত আপডেট, প্রতারণার সতর্কতা ও নতুন যাচাইকৃত বিজ্ঞপ্তির লিংকের জন্য অফিসিয়াল WhatsApp চ্যানেল। শুধু ব্রডকাস্ট।',
    joinLabelEn: 'Open WhatsApp channel',
    joinLabelBn: 'WhatsApp চ্যানেল খুলুন',
    lastCheckedAt: '2026-11-21',
    purposeEn: [
      'Short official updates',
      'Scam warnings and official notices',
      'Links back to verified pages on FIWFH',
    ],
    purposeBn: [
      'সংক্ষিপ্ত অফিসিয়াল আপডেট',
      'প্রতারণার সতর্কতা ও সরকারি নোটিশ',
      'FIWFH-এর যাচাইকৃত পেজের লিংক',
    ],
  },
  {
    id: 'whatsapp-community',
    url: ADMIN_SETTINGS.communityUrls.whatsappCommunity,
    nameEn: 'Join FIWFH WhatsApp Community',
    nameBn: 'FIWFH WhatsApp কমিউনিটিতে যোগ দিন',
    descriptionEn:
      'The official WhatsApp community for asking questions and sharing experiences. Keep personal details private and follow the safety rules below.',
    descriptionBn:
      'প্রশ্ন করা ও অভিজ্ঞতা শেয়ার করার জন্য অফিসিয়াল WhatsApp কমিউনিটি। ব্যক্তিগত তথ্য গোপন রাখুন এবং নিচের নিরাপত্তা নিয়ম মানুন।',
    joinLabelEn: 'Join WhatsApp community',
    joinLabelBn: 'WhatsApp কমিউনিটিতে যোগ দিন',
    lastCheckedAt: '2026-11-21',
    purposeEn: [
      'Ask general questions about job searching',
      'Share experiences, never personal job offers',
      'Never post passports, money or ID documents',
    ],
    purposeBn: [
      'চাকরি খোঁজা নিয়ে সাধারণ প্রশ্ন করুন',
      'অভিজ্ঞতা শেয়ার করুন, ব্যক্তিগত চাকরির প্রস্তাব নয়',
      'কখনো পাসপোর্ট, টাকা বা পরিচয়পত্র পোস্ট করবেন না',
    ],
  },
  {
    id: 'telegram-group',
    url: ADMIN_SETTINGS.communityUrls.telegramGroup,
    nameEn: 'Telegram Discussion Group',
    nameBn: 'Telegram আলোচনা গ্রুপ',
    descriptionEn:
      'The official Telegram discussion group for general questions and experience sharing. Keep personal details private and follow the safety rules.',
    descriptionBn:
      'সাধারণ প্রশ্ন ও অভিজ্ঞতা বিনিময়ের জন্য অফিসিয়াল Telegram আলোচনা গ্রুপ। ব্যক্তিগত তথ্য গোপন রাখুন এবং নিরাপত্তা নিয়ম মানুন।',
    joinLabelEn: 'Join Telegram discussion',
    joinLabelBn: 'Telegram আলোচনায় যোগ দিন',
    lastCheckedAt: '2026-11-21',
    purposeEn: [
      'Ask questions about documents and process',
      'Share experience, never personal job offers',
      'Safety rules apply in the group',
    ],
    purposeBn: [
      'কাগজপত্র ও প্রক্রিয়া নিয়ে প্রশ্ন করুন',
      'অভিজ্ঞতা শেয়ার করুন, ব্যক্তিগত চাকরির প্রস্তাব নয়',
      'গ্রুপে নিরাপত্তা নিয়ম প্রযোজ্য',
    ],
  },
];

/** True only for a real invite URL on an allowed WhatsApp/Telegram host. */
export function isAllowedCommunityUrl(value: string | null): boolean {
  if (!value) return false;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  if (!(ALLOWED_COMMUNITY_HOSTS as readonly string[]).includes(host)) return false;
  return ALLOWED_COMMUNITY_PATHS[host as keyof typeof ALLOWED_COMMUNITY_PATHS].test(parsed.pathname);
}

/** Channels that are actually open. */
export const ACTIVE_COMMUNITY_CHANNELS = COMMUNITY_CHANNELS.filter((c) =>
  isAllowedCommunityUrl(c.url),
);

export interface CommunityConfigIssue {
  id: string;
  message: string;
}

/** Data-only configuration check run before the site is built. */
export function validateCommunityChannels(
  channels: CommunityChannel[] = COMMUNITY_CHANNELS,
): CommunityConfigIssue[] {
  const issues: CommunityConfigIssue[] = [];
  const allowedIds: CommunityChannel['id'][] = [
    'whatsapp', 'whatsapp-community', 'telegram', 'telegram-group',
  ];
  const seen = new Set<string>();
  for (const channel of channels) {
    if (!allowedIds.includes(channel.id)) {
      issues.push({ id: channel.id, message: 'unknown channel id' });
    }
    if (seen.has(channel.id)) issues.push({ id: channel.id, message: 'duplicate channel id' });
    seen.add(channel.id);
    if (channel.url !== null && !isAllowedCommunityUrl(channel.url)) {
      issues.push({ id: channel.id, message: 'url is not a real invite on an allowed host' });
    }
    if (channel.url && !channel.lastCheckedAt) {
      issues.push({ id: channel.id, message: 'lastCheckedAt is missing' });
    }
    for (const [name, value] of Object.entries({
      nameEn: channel.nameEn,
      nameBn: channel.nameBn,
      descriptionEn: channel.descriptionEn,
      descriptionBn: channel.descriptionBn,
      joinLabelEn: channel.joinLabelEn,
      joinLabelBn: channel.joinLabelBn,
    })) {
      if (typeof value !== 'string' || !value.trim()) {
        issues.push({ id: channel.id, message: `${name} is missing` });
      }
    }
    for (const [name, list] of [
      ['purposeEn', channel.purposeEn],
      ['purposeBn', channel.purposeBn],
    ] as [string, string[]][]) {
      if (!Array.isArray(list) || list.length === 0 || list.some((v) => typeof v !== 'string' || !v.trim())) {
        issues.push({ id: channel.id, message: `${name} is missing` });
      }
    }
  }
  return issues;
}

export const COMMUNITY_CONFIG_ISSUES = validateCommunityChannels();

/** The only URL a Join button may use. `null` means "do not render a button". */
export function communityJoinUrl(channel: CommunityChannel): string | null {
  return isAllowedCommunityUrl(channel.url) ? channel.url : null;
}

/**
 * Official Facebook Page (owner-supplied 2026-12-12). This is a public Page,
 * not a community invite, so it is deliberately NOT part of
 * COMMUNITY_CHANNELS or the invite allowlist above — it renders as its own
 * card on the Community page and only through `facebookPageUrlOrNull()`.
 */
export const FACEBOOK_PAGE = {
  url: 'https://www.facebook.com/fiwfhly',
  nameEn: 'Fiwfhly — Overseas Job News',
  nameBn: 'Fiwfhly বিদেশে চাকরির খবর',
  descriptionEn:
    'Official FIWFH Facebook Page for overseas job news, guide updates and scam warnings.',
  descriptionBn:
    'বিদেশে চাকরির খবর, গাইডের আপডেট ও প্রতারণার সতর্কতার জন্য FIWFH-এর অফিসিয়াল Facebook পেজ।',
  joinLabelEn: 'Open Facebook Page',
  joinLabelBn: 'Facebook পেজ খুলুন',
} as const;

/** True only for a real Facebook Page URL (`/<username>` on facebook.com). */
export function isAllowedFacebookPageUrl(value: string | null): boolean {
  if (!value) return false;
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  if (host !== 'facebook.com' && host !== 'www.facebook.com') return false;
  return /^\/[A-Za-z0-9.]{5,}$/.test(parsed.pathname);
}

/** The only URL the Facebook Page button may use. */
export function facebookPageUrlOrNull(): string | null {
  return isAllowedFacebookPageUrl(FACEBOOK_PAGE.url) ? FACEBOOK_PAGE.url : null;
}

/** Official social profiles (owner handles, added 2026-12-19). */
export const SOCIAL_LINKS = [
  { id:'facebook-group', emoji:'👥', url:'https://www.facebook.com/groups/1469056255387824', nameBn:'FIWFH Facebook গ্রুপ', nameEn:'FIWFH Facebook Group', descBn:'আলোচনা ও অভিজ্ঞতা শেয়ারের গ্রুপ। দালালের বিজ্ঞাপন ও টাকা চাওয়া নিষেধ।', descEn:'Discussion group. No agent ads, no asking for money.', labelBn:'Facebook গ্রুপে যোগ দিন', labelEn:'Join Facebook Group' },
  { id:'youtube', emoji:'▶️', url:'https://www.youtube.com/@fiwfhjobs', nameBn:'YouTube — @fiwfhjobs', nameEn:'YouTube — @fiwfhjobs', descBn:'চাকরির খবর ও গাইডের ভিডিও।', descEn:'Job news and guide videos.', labelBn:'YouTube চ্যানেল খুলুন', labelEn:'Open YouTube channel' },
  { id:'tiktok', emoji:'🎵', url:'https://www.tiktok.com/@fiwfhly', nameBn:'TikTok — @fiwfhly', nameEn:'TikTok — @fiwfhly', descBn:'ছোট ভিডিওতে চাকরির খবর ও সতর্কতা।', descEn:'Short videos with job news and warnings.', labelBn:'TikTok খুলুন', labelEn:'Open TikTok' },
  { id:'instagram', emoji:'📸', url:'https://www.instagram.com/fiwfhly/', nameBn:'Instagram — @fiwfhly', nameEn:'Instagram — @fiwfhly', descBn:'Reels ও পোস্টারে চাকরির খবর।', descEn:'Job news in Reels and posters.', labelBn:'Instagram খুলুন', labelEn:'Open Instagram' },
  { id:'threads', emoji:'🧵', url:'https://www.threads.net/@fiwfhly', nameBn:'Threads — @fiwfhly', nameEn:'Threads — @fiwfhly', descBn:'ছোট আপডেট ও আলোচনা।', descEn:'Short updates and discussion.', labelBn:'Threads খুলুন', labelEn:'Open Threads' },
  { id:'pinterest', emoji:'📌', url:'https://www.pinterest.com/fiwfhly/', nameBn:'Pinterest — @fiwfhly', nameEn:'Pinterest — @fiwfhly', descBn:'চাকরির পোস্টার ও গাইডের Pin।', descEn:'Job posters and guide Pins.', labelBn:'Pinterest খুলুন', labelEn:'Open Pinterest' },
] as const;
