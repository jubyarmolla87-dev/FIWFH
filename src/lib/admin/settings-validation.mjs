/**
 * Site settings editable from /admin/: the homepage announcement (EN+BN)
 * and the four community invite URLs. The invite rules here mirror
 * `isAllowedCommunityUrl()` in `src/data/community.ts` exactly (same hosts,
 * same invite-shaped paths) — `tests/admin.test.mjs` runs both against the
 * same cases so they cannot drift apart. Plain ESM, shared by the browser
 * form, the Vercel function and the tests.
 */

export const COMMUNITY_URL_KEYS = ['telegram', 'whatsapp', 'whatsappCommunity', 'telegramGroup'];

const ALLOWED_PATHS = {
  'wa.me': /^\/\d{6,}$/,
  'chat.whatsapp.com': /^\/[A-Za-z0-9]{6,}$/,
  'whatsapp.com': /^\/channel\/[A-Za-z0-9]{6,}$/,
  't.me': /^\/[A-Za-z0-9_+\-]{3,}$/,
};

export function isAllowedCommunityUrl(value) {
  if (!value || typeof value !== 'string') return false;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  const pathRe = ALLOWED_PATHS[host];
  return Boolean(pathRe && pathRe.test(parsed.pathname));
}

const MAX_ANNOUNCEMENT = 500;

/** Normalise + validate raw settings input. Returns {settings, errors}. */
export function validateAdminSettings(input = {}) {
  const errors = [];
  const src = input && typeof input === 'object' ? input : {};
  const rawUrls = src.communityUrls && typeof src.communityUrls === 'object' ? src.communityUrls : {};
  const settings = { announcementEn: '', announcementBn: '', communityUrls: {} };

  for (const key of ['announcementEn', 'announcementBn']) {
    const v = typeof src[key] === 'string' ? src[key].trim() : '';
    if (v.length > MAX_ANNOUNCEMENT) {
      errors.push({ field: key, message: `${key} must be at most ${MAX_ANNOUNCEMENT} characters` });
    }
    settings[key] = v;
  }
  /* EN/BN parity: an announcement in only one language would leak a blank
     panel on the other homepage, so both or neither. */
  if (Boolean(settings.announcementEn) !== Boolean(settings.announcementBn)) {
    errors.push({
      field: 'announcement',
      message: 'announcement needs both English and Bengali text (or leave both empty)',
    });
  }

  for (const key of COMMUNITY_URL_KEYS) {
    const raw = rawUrls[key];
    const value = typeof raw === 'string' ? raw.trim() : '';
    if (value === '') {
      settings.communityUrls[key] = null;
    } else if (!isAllowedCommunityUrl(value)) {
      errors.push({
        field: `communityUrls.${key}`,
        message: `${key} must be an https invite link on wa.me, chat.whatsapp.com, whatsapp.com/channel/… or t.me (or empty)`,
      });
      settings.communityUrls[key] = null;
    } else {
      settings.communityUrls[key] = value;
    }
  }
  return { settings, errors };
}

/** Serialise settings to the committed TypeScript data file. */
export function serializeAdminSettings(settings) {
  const str = (v) => (v === null || v === undefined ? 'null' : JSON.stringify(String(v)));
  const urls = settings.communityUrls ?? {};
  return [
    '/**',
    ' * Site settings edited through the owner admin panel (/admin/).',
    ' *',
    ' * This file is written by the admin API (`src/lib/admin/settings-validation.mjs`)',
    ' * whenever the owner saves settings, and committed to Git like any other change.',
    ' * Editing it by hand in the same format also works. Empty announcement text hides',
    ' * the homepage banner; a null community URL renders no Join button for that channel.',
    ' */',
    'export interface AdminSettings {',
    '  announcementEn: string;',
    '  announcementBn: string;',
    '  communityUrls: {',
    '    telegram: string | null;',
    '    whatsapp: string | null;',
    '    whatsappCommunity: string | null;',
    '    telegramGroup: string | null;',
    '  };',
    '}',
    '',
    'export const ADMIN_SETTINGS: AdminSettings = {',
    `  announcementEn: ${str(settings.announcementEn ?? '')},`,
    `  announcementBn: ${str(settings.announcementBn ?? '')},`,
    '  communityUrls: {',
    `    telegram: ${str(urls.telegram)},`,
    `    whatsapp: ${str(urls.whatsapp)},`,
    `    whatsappCommunity: ${str(urls.whatsappCommunity)},`,
    `    telegramGroup: ${str(urls.telegramGroup)},`,
    '  },',
    '} as const;',
    '',
  ].join('\n');
}

function extractString(text, key) {
  const m = new RegExp(`${key}:\\s*("(?:[^"\\\\]|\\\\.)*"|null)`).exec(text);
  if (!m) return undefined;
  if (m[1] === 'null') return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return undefined;
  }
}

/** Read settings back from the committed TypeScript file (admin API GET). */
export function parseAdminSettings(text) {
  const urls = {};
  for (const key of COMMUNITY_URL_KEYS) {
    const v = extractString(String(text), key);
    urls[key] = typeof v === 'string' ? v : null;
  }
  return {
    announcementEn: extractString(String(text), 'announcementEn') ?? '',
    announcementBn: extractString(String(text), 'announcementBn') ?? '',
    communityUrls: urls,
  };
}
