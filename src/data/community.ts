/**
 * Community channel configuration.
 *
 * This is the single source of truth for the WhatsApp and Telegram links. The
 * owner has not supplied real links yet, so both are `null`: the Community page
 * renders an honest "coming soon" card with no Join button, and nothing
 * anywhere on the site links to a group that does not exist.
 *
 * When a real link is supplied:
 *  1. set `url` below (it must be an invite link on an allowed host);
 *  2. run `npm test` — `tests/community.test.mjs` rejects any other host, so a
 *     typo or a shortened/redirecting link cannot ship;
 *  3. update `lastCheckedAt`.
 *
 * Never invent a group link, and never point at a host outside this allowlist:
 * those are the only hosts that can actually host a WhatsApp or Telegram group.
 */

export interface CommunityChannel {
  id: 'whatsapp' | 'telegram';
  /** Real invite URL, or null while the channel does not exist. */
  url: string | null;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  /** What the channel will be used for, shown as a short honest list. */
  purposeEn: string[];
  purposeBn: string[];
}

export const ALLOWED_COMMUNITY_HOSTS = ['wa.me', 'chat.whatsapp.com', 't.me'] as const;

export const COMMUNITY_CHANNELS: CommunityChannel[] = [
  {
    id: 'whatsapp',
    url: null,
    nameEn: 'WhatsApp group',
    nameBn: 'WhatsApp গ্রুপ',
    descriptionEn:
      'A moderated group for new verified listings and quick questions. It does not exist yet, so there is no link and no Join button.',
    descriptionBn:
      'নতুন যাচাইকৃত বিজ্ঞপ্তি ও দ্রুত প্রশ্নের জন্য একটি মডারেটেড গ্রুপ। এটি এখনো চালু হয়নি, তাই কোনো লিংক বা Join বাটন নেই।',
    purposeEn: [
      'New verified listings, posted once — not daily spam',
      'Questions about documents and process',
      'Scam warnings and official notices',
    ],
    purposeBn: [
      'নতুন যাচাইকৃত বিজ্ঞপ্তি, একবার পোস্ট — প্রতিদিন স্প্যাম নয়',
      'কাগজপত্র ও প্রক্রিয়া নিয়ে প্রশ্ন',
      'প্রতারণার সতর্কতা ও সরকারি নোটিশ',
    ],
  },
  {
    id: 'telegram',
    url: null,
    nameEn: 'Telegram channel',
    nameBn: 'Telegram চ্যানেল',
    descriptionEn:
      'A read-only channel for announcements and guide updates. It does not exist yet, so there is no link and no Join button.',
    descriptionBn:
      'ঘোষণা ও গাইড আপডেটের জন্য একটি রিড-অনলি চ্যানেল। এটি এখনো চালু হয়নি, তাই কোনো লিংক বা Join বাটন নেই।',
    purposeEn: [
      'Announcements when a new country or guide is added',
      'Corrections to a listing that changed',
      'No direct messages, no job applications',
    ],
    purposeBn: [
      'নতুন দেশ বা গাইড যোগ হলে ঘোষণা',
      'বিজ্ঞপ্তি বদলালে সংশোধনী',
      'সরাসরি মেসেজ নেই, চাকরির আবেদন নেই',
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
  return (ALLOWED_COMMUNITY_HOSTS as readonly string[]).includes(host);
}

/** Channels that are actually open. Empty until the owner supplies links. */
export const ACTIVE_COMMUNITY_CHANNELS = COMMUNITY_CHANNELS.filter((c) =>
  isAllowedCommunityUrl(c.url),
);
