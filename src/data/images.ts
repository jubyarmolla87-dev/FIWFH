/**
 * Image registry.
 *
 * Every photograph on the site is referenced from here, never inline. The files
 * themselves are produced by `scripts/fetch-images.mjs` (photographs) and
 * `scripts/make-guide-art.mjs` (guide illustrations); see
 * `docs/IMAGE_ASSET_SOURCES.md` for the licence of each one.
 *
 * Adding an image = add an entry here + a matching entry in the fetch script.
 */

import type { Lang } from './site';

export type PhotoGroup = 'hero' | 'regions' | 'sectors' | 'countries';

export interface Photo {
  id: string;
  group: PhotoGroup;
  /** Responsive widths that actually exist on disk. */
  widths: number[];
  /** Crop aspect ratio (width / height). */
  ratio: number;
  alt: { bn: string; en: string };
}

export const PHOTOS: Record<string, Photo> = {
  /**
   * Approved AI-generated hero photograph from `docs/new images/new hero image.png`:
   * a young traveller with a backpack in an airport terminal under a Departures
   * sign. The old landmark collage is no longer part of the site. Not a stock
   * photograph and not CC0 — see `docs/IMAGE_ASSET_SOURCES.md`. The alt text
   * describes the scene only; it must never suggest the person is a FIWFH worker,
   * client or success story.
   */
  hero: {
    id: 'hero',
    group: 'hero',
    widths: [320, 480, 640, 886],
    ratio: 886 / 934,
    alt: {
      bn: 'বিমানবন্দরের টার্মিনালে ব্যাগ কাঁধে এক তরুণ যাত্রী উপরে ডিপার্চার সাইনের দিকে তাকিয়ে আছেন; পেছনে টাওয়ার ও টার্মিনাল',
      en: 'A young traveller with a backpack in an airport terminal, looking up towards a Departures sign, with the airport tower and terminal behind',
    },
  },
  'region-middle-east': {
    id: 'region-middle-east',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'উঁচু ভবনে ঘেরা একটি আধুনিক শহরের আকাশরেখা',
      en: 'A modern city skyline framed by high-rise buildings',
    },
  },
  'region-europe': {
    id: 'region-europe',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'সূর্যাস্তের আলোয় একটি ইউরোপীয় শহরের আকাশরেখা',
      en: 'A European city skyline in sunset light',
    },
  },
  'region-asia': {
    id: 'region-asia',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'নদীর পাশে একটি এশীয় শহরের আকাশরেখা',
      en: 'An Asian city skyline beside a river',
    },
  },
  'region-north-america': {
    id: 'region-north-america',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'টরন্টোর আকাশরেখা — সিএন টাওয়ারসহ, উত্তর আমেরিকার গন্তব্যস্থলের প্রতীকী ছবি',
      en: 'Toronto skyline with the CN Tower, an illustrative view of a North American destination',
    },
  },
  'region-oceania': {
    id: 'region-oceania',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'অকল্যান্ডের বন্দর ও আকাশরেখা, স্কাই টাওয়ারসহ — ওশেনিয়ার গন্তব্যস্থলের প্রতীকী ছবি',
      en: 'Auckland harbour and skyline with the Sky Tower, an illustrative view of an Oceania destination',
    },
  },
  'region-africa': {
    id: 'region-africa',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'টেবিল মাউন্টেনের পটভূমিতে কেপ টাউন সিটি হল — আফ্রিকার গন্তব্যস্থলের প্রতীকী ছবি',
      en: 'Cape Town City Hall with Table Mountain behind it, an illustrative view of an African destination',
    },
  },
  'region-latin-america': {
    id: 'region-latin-america',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'সাও পাওলোর শহরকেন্দ্রের আকাশরেখা ও প্রধান সড়ক — লাতিন আমেরিকার গন্তব্যস্থলের প্রতীকী ছবি',
      en: 'Downtown São Paulo skyline above a main avenue, an illustrative view of a Latin American destination',
    },
  },
  'region-remote': {
    id: 'region-remote',
    group: 'regions',
    widths: [480, 800],
    ratio: 4 / 3,
    alt: {
      bn: 'বাড়ির ডেস্কে ল্যাপটপ নিয়ে দূর থেকে কাজ করা একজন কর্মীর হাত',
      en: 'A remote worker’s hands on a laptop at a desk at home',
    },
  },
  'sector-construction': {
    id: 'sector-construction',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'রড ও শাটারিংয়ের ওপর কাজ করা একজন নির্মাণকর্মী',
      en: 'A construction worker on steel reinforcement and shuttering',
    },
  },
  'sector-electrical': {
    id: 'sector-electrical',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'ট্রাফিক সিগন্যালের বৈদ্যুতিক যন্ত্রপাতি মেরামত করছেন একজন টেকনিশিয়ান',
      en: 'A technician servicing electrical equipment in a traffic signal cabinet',
    },
  },
  'sector-welding': {
    id: 'sector-welding',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'ধাতু জোড়া দিতে গিয়ে স্পার্ক ছড়াচ্ছে একজন ওয়েল্ডারের কাজ',
      en: 'Sparks flying as a welder joins metal',
    },
  },
  'sector-plumbing': {
    id: 'sector-plumbing',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'ভবনের ভেতরে ইনস্টল করা পাইপ ও ভালভ',
      en: 'Pipes and valves installed inside a building',
    },
  },
  'sector-driving': {
    id: 'sector-driving',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'বাসচালকের আসন থেকে সামনের রাস্তার দৃশ্য',
      en: 'The road ahead seen from a bus driver’s seat',
    },
  },
  'sector-manufacturing': {
    id: 'sector-manufacturing',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'কারখানার উৎপাদন লাইনে চলমান মেশিন',
      en: 'Machinery running on a factory production line',
    },
  },
  'sector-factory-work': {
    id: 'sector-factory-work',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'গুদামে সাজানো কার্টনের বাক্স ও ফর্কলিফট',
      en: 'Stacked cartons and a forklift inside a warehouse',
    },
  },
  'sector-healthcare': {
    id: 'sector-healthcare',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'হাসপাতালের করিডোরে একটি হুইলচেয়ার',
      en: 'A wheelchair in a hospital corridor',
    },
  },
  'sector-nursing': {
    id: 'sector-nursing',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'নার্সিং ইউনিফর্ম পরা একজন নার্স ট্যাবলেট হাতে',
      en: 'A nurse in scrubs holding a tablet',
    },
  },
  'sector-caregiving': {
    id: 'sector-caregiving',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'বৃদ্ধ ব্যক্তির হাত ধরে রাখা একজন সেবাদানকারীর হাত',
      en: 'A caregiver’s hands holding an elderly person’s hand',
    },
  },
  'sector-domestic-work': {
    id: 'sector-domestic-work',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'কাঠের মেঝে পরিষ্কার করার মপ',
      en: 'A mop on a wooden floor being cleaned',
    },
  },
  'sector-hospitality': {
    id: 'sector-hospitality',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'রেস্তোরাঁয় অর্ডার নেওয়া একজন কর্মীর হাত ও নোটপ্যাড',
      en: 'A restaurant worker taking an order on a notepad',
    },
  },
  'sector-hotel-restaurant': {
    id: 'sector-hotel-restaurant',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'পেশাদার রেস্তোরাঁর রান্নাঘরে কাজ করছেন বাবুর্চিরা',
      en: 'Chefs at work in a professional restaurant kitchen',
    },
  },
  'sector-agriculture': {
    id: 'sector-agriculture',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'গমের খেতে হারভেস্টার দিয়ে ফসল কাটা হচ্ছে',
      en: 'A wheat field being harvested with a combine harvester',
    },
  },
  'sector-it': {
    id: 'sector-it',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'ল্যাপটপে কোড লেখা একজন প্রোগ্রামারের হাত',
      en: 'A programmer’s hands writing code on a laptop',
    },
  },
  'sector-other': {
    id: 'sector-other',
    group: 'sectors',
    widths: [320, 640],
    ratio: 4 / 3,
    alt: {
      bn: 'কর্মশালায় ড্রিল মেশিন ও হাতিয়ার',
      en: 'A drill press and tools on a workshop bench',
    },
  },
  'country-saudi-arabia': {
    id: 'country-saudi-arabia',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'উঁচু থেকে তোলা রিয়াদ শহরের ছবি — সৌদি আরবের রাজধানী',
      en: 'Aerial view over Riyadh, the capital of Saudi Arabia',
    },
  },
  'country-uae': {
    id: 'country-uae',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'আবু ধাবির আকাশরেখা ও পানিতে একটি পালতোলা নৌকা',
      en: 'Abu Dhabi skyline with a sailing boat on the water',
    },
  },
  'country-qatar': {
    id: 'country-qatar',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'রাতে দোহা শহরের আলোকিত আকাশরেখা',
      en: 'Doha skyline lit up at night',
    },
  },
  'country-oman': {
    id: 'country-oman',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'মাস্কাটে সুলতান কাবুস মসজিদের সাদা উঠান ও মিনার',
      en: 'The white courtyard and minaret of the Sultan Qaboos Grand Mosque in Muscat',
    },
  },
  'country-malaysia': {
    id: 'country-malaysia',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'সন্ধ্যায় কুয়ালালামপুরের আকাশরেখা',
      en: 'Kuala Lumpur skyline at dusk',
    },
  },
  'country-singapore': {
    id: 'country-singapore',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'রাতে সিঙ্গাপুরের মেরিনা বে ও মারিনা বে স্যান্ডস',
      en: 'Marina Bay and Marina Bay Sands in Singapore at night',
    },
  },
  'country-germany': {
    id: 'country-germany',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'সন্ধ্যায় ফ্রাঙ্কফুর্টের আকাশরেখা ও মাইন নদী',
      en: 'Frankfurt skyline and the river Main at dusk',
    },
  },
  'country-japan': {
    id: 'country-japan',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'টোকিও টাওয়ার ও শহরের আকাশরেখা',
      en: 'Tokyo Tower above the city skyline',
    },
  },
  'country-south-korea': {
    id: 'country-south-korea',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'হান নদীর পাশে সিউল শহরের আকাশরেখা',
      en: 'Seoul skyline along the Han River',
    },
  },
  'country-canada': {
    id: 'country-canada',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'পার্লামেন্ট হিল থেকে দেখা অটোয়ার শহরকেন্দ্রের আকাশরেখা',
      en: 'Downtown Ottawa skyline seen from Parliament Hill',
    },
  },
  'country-united-kingdom': {
    id: 'country-united-kingdom',
    group: 'countries',
    widths: [320, 640],
    ratio: 16 / 10,
    alt: {
      bn: 'অক্সফোর্ডের হার্টফোর্ড কলেজের ‘ব্রিজ অব সাইস’ সেতু',
      en: 'The Bridge of Sighs at Hertford College, Oxford',
    },
  },
};

/** Photograph used by each sector card, by sector id. */
const SECTOR_PHOTOS: Record<string, string> = {
  construction: 'sector-construction',
  electrical: 'sector-electrical',
  welding: 'sector-welding',
  plumbing: 'sector-plumbing',
  driving: 'sector-driving',
  manufacturing: 'sector-manufacturing',
  'factory-work': 'sector-factory-work',
  healthcare: 'sector-healthcare',
  nursing: 'sector-nursing',
  caregiving: 'sector-caregiving',
  'domestic-work': 'sector-domestic-work',
  hospitality: 'sector-hospitality',
  'hotel-restaurant': 'sector-hotel-restaurant',
  agriculture: 'sector-agriculture',
  'it-technology': 'sector-it',
  other: 'sector-other',
};

/** Photograph used by each region card, by region id. */
const REGION_PHOTOS: Record<string, string> = {
  'middle-east': 'region-middle-east',
  europe: 'region-europe',
  asia: 'region-asia',
  'north-america': 'region-north-america',
  oceania: 'region-oceania',
  africa: 'region-africa',
  'latin-america': 'region-latin-america',
  remote: 'region-remote',
};

/**
 * Destination cards on the homepage, by country id.
 *
 * Only the eleven promoted destinations have a photograph. Every other country
 * simply has no card on the homepage, so there is no fallback: a card is only
 * rendered for a country that is listed here, which keeps eleven different
 * photographs from being replaced by one repeated stock image.
 */
const COUNTRY_PHOTOS: Record<string, string> = {
  'saudi-arabia': 'country-saudi-arabia',
  uae: 'country-uae',
  qatar: 'country-qatar',
  oman: 'country-oman',
  malaysia: 'country-malaysia',
  singapore: 'country-singapore',
  germany: 'country-germany',
  japan: 'country-japan',
  'south-korea': 'country-south-korea',
  canada: 'country-canada',
  'united-kingdom': 'country-united-kingdom',
};

/** Guide illustrations, by guide slug. */
const GUIDE_ART: Record<string, string> = {
  '01-official-cost-check': '01-official-cost-check',
  '02-bmet-registration': '02-bmet-registration',
  '03-agency-licence-check': '03-agency-licence-check',
  '04-scam-signs': '04-scam-signs',
  '05-visa-types': '05-visa-types',
  '06-documents-checklist': '06-documents-checklist',
  '07-ad-verification-checklist': '07-ad-verification-checklist',
  '08-legal-pathways': '08-legal-pathways',
  '09-predeparture-process': '09-predeparture-process',
  '10-if-cheated': '10-if-cheated',
};

/* ------------------------------------------------------------------ helpers */

const FALLBACK: Photo = PHOTOS.hero!;

function photoOr(id: string | undefined): Photo {
  return (id && PHOTOS[id]) || FALLBACK;
}

/** Plain `src` — the widest variant, used as the fallback. */
export function photoSrc(photo: Photo): string {
  return `/images/${photo.group}/${photo.id}.webp`;
}

/** `srcset` for the responsive widths that exist on disk. */
export function photoSrcset(photo: Photo): string {
  return photo.widths
    .map((w) => `/images/${photo.group}/${photo.id}-${w}.webp ${w}w`)
    .join(', ');
}

export function photoAlt(photo: Photo, lang: Lang): string {
  return lang === 'en' ? photo.alt.en : photo.alt.bn;
}

export function sectorPhoto(sectorId: string): Photo {
  return photoOr(SECTOR_PHOTOS[sectorId]);
}

/**
 * Region photograph, or `undefined` when the region has none yet.
 *
 * Every region in the registry now has its own licence-clear photograph (CC0,
 * downloaded locally). The `undefined` path is kept because a future region
 * added without an asset must still fall back to the plain navy panel rather
 * than borrowing another region's picture.
 */
export function regionPhoto(regionId: string): Photo | undefined {
  const id = REGION_PHOTOS[regionId];
  return id ? PHOTOS[id] : undefined;
}

/**
 * Destination-card photograph for a country, or `undefined` when the country
 * has none. Returning undefined (rather than the hero fallback) is deliberate:
 * a destination card without its own photograph must not silently borrow
 * another country's picture.
 */
export function countryPhoto(countryId: string): Photo | undefined {
  const id = COUNTRY_PHOTOS[countryId];
  return id ? PHOTOS[id] : undefined;
}

/** Guide artwork is SVG, so it only needs a path. */
export function guideArt(guideSlug: string): string {
  const key = GUIDE_ART[guideSlug] ?? guideSlug;
  return `/images/guides/${key}.svg`;
}

/**
 * Flag assets for the countries in `countries.ts`.
 *
 * Two sources on purpose:
 *  - PNG files downloaded from a free flag source for the original 14
 *    countries (see docs/IMAGE_ASSET_SOURCES.md);
 *  - hand-drawn SVG files for the countries added later, so the repository
 *    carries no extra third-party artwork and the flags stay sharp on any
 *    screen (`node scripts/make-flags.mjs` redraws them).
 *
 * Anything unknown falls back to a neutral globe mark instead of guessing a
 * path, so a new country can never ship a broken image.
 */
const FLAG_PNG = new Set([
  /* original 14 */
  'ae', 'bh', 'de', 'hr', 'jp', 'kr', 'kw', 'my', 'om', 'pl', 'qa', 'ro', 'sa', 'sg',
  /* v1.8.0 expansion — public-domain PNGs from flagcdn.com (see
     docs/IMAGE_ASSET_SOURCES.md) */
  'au', 'bg', 'bn', 'ca', 'cl', 'cy', 'ee', 'es', 'gb', 'hk', 'is', 'kz', 'lu', 'mt',
  'mu', 'nz', 'pa', 'pt', 'sc', 'si', 'sk', 'tw', 'us', 'za',
]);
const FLAG_SVG = new Set([
  'at', 'bd', 'be', 'ch', 'cn', 'cz', 'dk', 'fi', 'fr', 'ge', 'gr', 'hu', 'id', 'ie', 'it', 'lt', 'lv',
  'mv', 'nl', 'no', 'ph', 'se', 'th', 'tr', 'vn', 'xx',
]);

/** Flag asset path for an ISO 3166-1 alpha-2 code (any case). */
export function flagSrc(code: string): string {
  const key = code.toLowerCase();
  if (FLAG_PNG.has(key)) return `/images/flags/${key}.png`;
  if (FLAG_SVG.has(key)) return `/images/flags/${key}.svg`;
  return '/images/flags/_generic.svg';
}
