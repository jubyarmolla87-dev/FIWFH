/**
 * FIWFH — image asset pipeline.
 *
 * Downloads the curated, licence-verified photographs, crops them to the exact
 * aspect ratios used by the layouts, and writes responsive WebP variants into
 * `public/images/`. Also downloads country flag assets and regenerates
 * `docs/IMAGE_ASSET_SOURCES.md` from the single source of truth below.
 *
 * Usage:  node scripts/fetch-images.mjs
 *         node scripts/fetch-images.mjs --only=countries   (one group only)
 *         node scripts/fetch-images.mjs --docs-only        (no re-encoding)
 *
 * Every asset here is CC0 / public-domain. Nothing is hotlinked at runtime:
 * the site only ever serves the files this script writes into public/images/.
 */

import { mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "images");
/* Downloaded originals are a build cache, not site assets. Keeping them outside
   public/ means they are never copied into dist/ and never deployed. */
const CACHE = path.join(ROOT, ".cache", "images");

const UA = "FIWFH-asset-pipeline/1.0 (+https://fiwfh.pages.dev)";

/**
 * Photo set.
 *  group    — output subdirectory
 *  widths   — responsive widths to emit (WebP)
 *  ratio    — crop aspect ratio (width / height)
 *
 * The homepage hero is deliberately absent: it is a custom AI-generated image
 * supplied by the project owner, not a downloaded photograph. It is written by
 * `scripts/encode-hero.mjs` from `assets/source/hero-ai-original.jpg`, so a run
 * of this script can never overwrite it. See docs/IMAGE_ASSET_SOURCES.md.
 */
const PHOTOS = [
  {
    id: "region-middle-east",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "দুবাই শহরের আকাশরেখা — মধ্যপ্রাচ্যের গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Dubai city skyline, an illustrative view of a Middle East destination",
    },
    title: "Dubai city skyline",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5905208/dubai-city-skyline-free-public-domain-cc0-photo",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvcHg4MzMxOTktaW1hZ2Uta3d2dXl1ZHYuanBn.jpg",
    use: "Middle East region card and region page header.",
  },
  {
    id: "region-europe",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "ওয়ারশ শহরের আকাশরেখা — ইউরোপের গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Warsaw skyline, an illustrative view of a European destination",
    },
    title: "Warsaw skyline, Poland",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5917396/photo-image-public-domain-free-city",
    source:
      "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2Zyc2tpdHRlcnBob3RvMDAxNDgtaW1hZ2Uta3d2d3ZwNnMuanBn.jpg",
    use: "Europe region card and region page header.",
  },
  {
    id: "region-asia",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "সিঙ্গাপুর শহরের আকাশরেখা — এশিয়ার গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Singapore skyline, an illustrative view of an Asian destination",
    },
    title: "Singapore skyline",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5915024/photo-image-public-domain-free-city",
    source:
      "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL3B4MTAwNDQzMC1pbWFnZS1rd3Z3aDczOC5qcGc.jpg",
    use: "Asia region card and region page header.",
  },
  {
    id: "region-north-america",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "টরন্টোর আকাশরেখা — সিএন টাওয়ারসহ, উত্তর আমেরিকার গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Toronto skyline with the CN Tower, an illustrative view of a North American destination",
    },
    title: "Toronto skyline, Ontario, Canada",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Peter Glyn",
    page: "https://commons.wikimedia.org/wiki/File:Toronto_Skyline,_Ontario_Canada.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/7/73/Toronto_Skyline%2C_Ontario_Canada.jpg",
    use: "North America region card and region page header.",
  },
  {
    id: "region-oceania",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "অকল্যান্ডের বন্দর ও আকাশরেখা, স্কাই টাওয়ারসহ — ওশেনিয়ার গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Auckland harbour and skyline with the Sky Tower, an illustrative view of an Oceania destination",
    },
    title: "Auckland skyline and harbour, New Zealand",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Daderot",
    page: "https://commons.wikimedia.org/wiki/File:Skyline_-_Auckland,_NZ_-_DSC07092.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/d/d8/Skyline_-_Auckland%2C_NZ_-_DSC07092.jpg",
    use: "Oceania region card and region page header.",
  },
  {
    id: "region-africa",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "টেবিল মাউন্টেনের পটভূমিতে কেপ টাউন সিটি হল — আফ্রিকার গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Cape Town City Hall with Table Mountain behind it, an illustrative view of an African destination",
    },
    title: "Cape Town City Hall and Table Mountain, South Africa",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "lumoplank",
    page: "https://commons.wikimedia.org/wiki/File:Cape_Town,_assorted_-_CapeTown4059.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/f/fe/Cape_Town%2C_assorted_-_CapeTown4059.jpg",
    use: "Africa region card and region page header.",
  },
  {
    id: "region-latin-america",
    group: "regions",
    widths: [480, 800],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "সাও পাওলোর শহরকেন্দ্রের আকাশরেখা ও প্রধান সড়ক — লাতিন আমেরিকার গন্তব্যস্থলের প্রতীকী ছবি",
      en: "Downtown São Paulo skyline above a main avenue, an illustrative view of a Latin American destination",
    },
    title: "Downtown São Paulo skyline, Brazil",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Wilfredor",
    page:
      "https://commons.wikimedia.org/wiki/File:Avenue_and_the_downtown_skyline_of_Sao_Paulo.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/1/1e/Avenue_and_the_downtown_skyline_of_Sao_Paulo.jpg",
    use: "Latin America region card and region page header.",
  },
  {
    id: "sector-construction",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "নির্মাণ সাইটে কাজ করা শ্রমিক",
      en: "Construction worker on a building site",
    },
    title: "Construction site worker",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5927506/photo-image-public-domain-construction-free",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZnJ1bnNwbGFzaDE4NDA3LWltYWdlLWt3dnloemp2LmpwZw.jpg",
    use: "Construction sector card.",
  },
  {
    id: "sector-welding",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "ধাতু ওয়েল্ডিং করার সময় স্পার্ক ছড়াচ্ছে",
      en: "Welder working on metal with sparks flying",
    },
    title: "Welder crafting metal sparks",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5969941/welder",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvaXMxNjg2Ny1pbWFnZS1rd3lzZGI1ci5qcGc.jpg",
    use: "Welding sector card.",
  },
  {
    id: "sector-manufacturing",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "কারখানার উৎপাদন লাইনে কাজ চলছে",
      en: "Factory production line in operation",
    },
    title: "Factory production line",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5964269/free-public-domain-cc0-photo",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDEzOTQwLWltYWdlLWt3eXJpcGpmLmpwZw.jpg",
    use: "Manufacturing sector card.",
  },
  {
    id: "sector-healthcare",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "হাসপাতালের করিডোরে হুইলচেয়ার",
      en: "Wheelchair in a hospital corridor",
    },
    title: "Wheelchair Hospital",
    provider: "StockSnap.io",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Direct Media",
    page: "https://stocksnap.io/photo/wheelchair-hospital-M38DGA9LK7",
    source: "https://cdn.stocksnap.io/img-thumbs/960w/M38DGA9LK7.jpg",
    use: "Healthcare sector card.",
  },
  {
    id: "sector-caregiving",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "বৃদ্ধ ব্যক্তির যত্ন নেওয়ার দৃশ্য",
      en: "Caregiving scene with an elderly person",
    },
    title: "Elderly care",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5963988/free-public-domain-cc0-photo",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDI4NTc4LWltYWdlLWt3eXJpamwwLmpwZw.jpg",
    use: "Caregiving sector card.",
  },
  {
    id: "sector-hospitality",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "রেস্তোরাঁয় পরিবেশনের কাজ",
      en: "Restaurant service work",
    },
    title: "Restaurant service",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/5963864/free-public-domain-cc0-photo",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHgxMDQ4MzY4LWltYWdlLWt3eXJoNnp2LmpwZw.jpg",
    use: "Hospitality sector card.",
  },
  {
    id: "sector-agriculture",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "গমের খেতে হারভেস্টার দিয়ে ফসল কাটা হচ্ছে",
      en: "Wheat field being harvested with a combine harvester",
    },
    title: "Wheat harvest in Uttar Pradesh",
    provider: "WordPress Photo Directory",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Mohammad Shoeb Ansari",
    page: "https://wordpress.org/photos/photo/94868902cd/",
    source: "https://pd.w.org/2025/08/94868902cd42b5356.76260588-2048x1152.jpg",
    use: "Agriculture sector card.",
  },
  {
    id: "sector-it",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "কম্পিউটারে প্রোগ্রামিং করার কাজ",
      en: "Programmer working at a computer",
    },
    title: "Computer programmer",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Free-Photos from Pixabay",
    page: "https://commons.wikimedia.org/w/index.php?curid=99618818",
    source: "https://upload.wikimedia.org/wikipedia/commons/1/15/ComputerProgrammer.jpg",
    use: "IT and technology sector card.",
  },
  {
    id: "sector-electrical",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "ট্রাফিক সিগন্যালের বৈদ্যুতিক যন্ত্রপাতি ইনস্টল করছেন একজন টেকনিশিয়ান",
      en: "Technician installing electrical equipment in a traffic signal cabinet",
    },
    title: "Electrical equipment installation",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/9658862/image-person-public-domain-man",
    source:
      "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTExL2ZsNDA4NDE1MjY1NDAtaW1hZ2UuanBn.jpg",
    use: "Electrical sector card.",
  },
  {
    id: "sector-driving",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "বাসচালকের আসন থেকে সামনের রাস্তার দৃশ্য",
      en: "View from a bus driver's seat over the road ahead",
    },
    title: "Bus driver seat view, Okinawa",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Naha Mama Pavilionz",
    page: "https://commons.wikimedia.org/w/index.php?curid=159242820",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/e/ee/JP_%E6%97%A5%E6%9C%AC_Japan_%E6%B2%96%E7%B9%A9_OKINAWA_Naha_shuttle_bus_view_from_Chatan_city_to_%E9%82%A3%E9%9C%B8%E6%A9%9F%E5%A0%B4_Naha_Airport_via_%E5%9C%8B%E9%81%9358%E8%99%9F_National_Route_morning_1128am_January_2025_R12S_bus_driver_seat.jpg",
    use: "Driving sector card.",
  },
  {
    id: "sector-plumbing",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "শিল্প ভবনের ভেতরে পাইপ ও ভালভের ইনস্টলেশন",
      en: "Industrial pipework and valves installed inside a plant room",
    },
    title: "Hydraulic systems pipework",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/3370633/free-photo-image-hydraulic-pipes-pipeline",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvZmwzNzQ5NjQ3NTc4MS1pbWFnZS1rcHFrOHVwcS5qcGc.jpg",
    use: "Plumbing sector card.",
  },
  {
    id: "sector-nursing",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "নার্সিং ইউনিফর্ম পরা একজন নার্স ট্যাবলেট হাতে কাজ করছেন",
      en: "A nurse in scrubs working with a tablet",
    },
    title: "Female nurse",
    provider: "StockSnap.io",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Direct Media",
    page: "https://stocksnap.io/photo/female-nurse-XYNYITNTU1",
    source: "https://cdn.stocksnap.io/img-thumbs/960w/XYNYITNTU1.jpg",
    use: "Nursing sector card.",
  },
  {
    id: "sector-factory-work",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "গুদামে ফর্কলিফট ও কার্টনের বাক্স",
      en: "Forklift and stacked cartons inside a warehouse",
    },
    title: "Warehouse operations",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "U.S. Department of Agriculture",
    page: "https://www.rawpixel.com/image/3306110/free-photo-image-warehouse-box",
    source:
      "https://images.rawpixel.com/image_1300/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZmw0OTcwNDcwMzE2OC1wdWJsaWMtaW1hZ2Uta293czg0MGcuanBn.jpg",
    use: "Factory and warehouse sector card.",
  },
  {
    id: "sector-hotel-restaurant",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "পেশাদার রেস্তোরাঁর রান্নাঘরে বাবুর্চিরা কাজ করছেন",
      en: "Chefs working in a professional restaurant kitchen",
    },
    title: "Restaurant kitchen",
    provider: "StockSnap.io",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Michael Browning",
    page: "https://stocksnap.io/photo/restaurant-kitchen-0HCMIT272C",
    source: "https://cdn.stocksnap.io/img-thumbs/960w/0HCMIT272C.jpg",
    use: "Hotel and restaurant sector card.",
  },
  {
    id: "sector-domestic-work",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "কাঠের মেঝে পরিষ্কার করার জন্য মপ",
      en: "A mop resting on a wooden floor being cleaned",
    },
    title: "Mop and floor cleaning",
    provider: "StockSnap.io",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Michal Jarmoluk",
    page: "https://stocksnap.io/photo/mop-sweeping-J4C1WJDMMU",
    source: "https://cdn.stocksnap.io/img-thumbs/960w/J4C1WJDMMU.jpg",
    use: "Domestic and cleaning work sector card.",
  },
  {
    id: "sector-other",
    group: "sectors",
    widths: [320, 640],
    ratio: 4 / 3,
    quality: 72,
    alt: {
      bn: "কর্মশালায় ড্রিল মেশিন ও যন্ত্রপাতি",
      en: "A drill press and tools on a workshop bench",
    },
    title: "Workbench machinery",
    provider: "StockSnap.io",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Lisa Fotios",
    page: "https://stocksnap.io/photo/workbench-machinery-RKR8CFTODQ",
    source: "https://cdn.stocksnap.io/img-thumbs/960w/RKR8CFTODQ.jpg",
    use: "Generic trades sector card (\"Other\").",
  },
  /* --- country cards -----------------------------------------------------
     One photograph per promoted destination. Nine different cities on purpose:
     repeating one skyline under nine country names would be a lie about what
     the reader is looking at. All CC0, all downloaded locally. */
  {
    id: "country-saudi-arabia",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "উঁচু থেকে তোলা রিয়াদ শহরের ছবি — সৌদি আরবের রাজধানী",
      en: "Aerial view over Riyadh, the capital of Saudi Arabia",
    },
    title: "Riyadh aerial view",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/3290654/free-photo-image-aerial-view-building-cc0",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvdXB3azYxODk5MjQ1LXdpa2ltZWRpYS1pbWFnZS1rb3dqdm9jaS5qcGc.jpg",
    use: "Homepage popular-destination card for Saudi Arabia.",
  },
  {
    id: "country-uae",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "আবু ধাবির আকাশরেখা ও পানিতে একটি পালতোলা নৌকা",
      en: "Abu Dhabi skyline with a sailing boat on the water",
    },
    title: "Abu Dhabi skyline",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Makalu",
    page: "https://commons.wikimedia.org/wiki/File:Skylines_of_Abu_Dhabi_by_Makalu.jpg",
    source: "https://upload.wikimedia.org/wikipedia/commons/1/10/Skylines_of_Abu_Dhabi_by_Makalu.jpg",
    use: "Homepage popular-destination card for the United Arab Emirates.",
  },
  {
    id: "country-qatar",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "রাতে দোহা শহরের আলোকিত আকাশরেখা",
      en: "Doha skyline lit up at night",
    },
    title: "Doha skyline at night",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Ahmed A. Ghaffar",
    page: "https://commons.wikimedia.org/wiki/File:Night_skylines_of_Doha_by_Ahmed_A._Ghaffar.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/4/47/Night_skylines_of_Doha_by_Ahmed_A._Ghaffar.jpg",
    use: "Homepage popular-destination card for Qatar.",
  },
  {
    id: "country-oman",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "মাস্কাটে সুলতান কাবুস মসজিদের সাদা উঠান ও মিনার",
      en: "The white courtyard and minaret of the Sultan Qaboos Grand Mosque in Muscat",
    },
    title: "Sultan Qaboos Grand Mosque, Muscat",
    provider: "WordPress Photo Directory",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Lokesh Prem Budhrani",
    page: "https://wordpress.org/photos/photo/5066305981/",
    source: "https://pd.w.org/2022/08/506630598190f7316.03658406-2048x1359.jpeg",
    use: "Homepage popular-destination card for Oman.",
  },
  {
    id: "country-malaysia",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "সন্ধ্যায় কুয়ালালামপুরের আকাশরেখা",
      en: "Kuala Lumpur skyline at dusk",
    },
    title: "Kuala Lumpur skyline at dusk",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Zukiman Mohamad",
    page: "https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Skyline_at_dusk.jpg",
    source: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Kuala_Lumpur_Skyline_at_dusk.jpg",
    use: "Homepage popular-destination card for Malaysia.",
  },
  {
    id: "country-singapore",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "রাতে সিঙ্গাপুরের মেরিনা বে ও মারিনা বে স্যান্ডস",
      en: "Marina Bay and Marina Bay Sands in Singapore at night",
    },
    title: "Marina Bay, Singapore",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Ypsilon from Finland",
    page: "https://commons.wikimedia.org/wiki/File:Singapore_Marina_Bay_from_Merlion.JPG",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/f/f1/Singapore_Marina_Bay_from_Merlion.JPG",
    use: "Homepage popular-destination card for Singapore.",
  },
  {
    id: "country-germany",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "সন্ধ্যায় ফ্রাঙ্কফুর্টের আকাশরেখা ও মাইন নদী",
      en: "Frankfurt skyline and the river Main at dusk",
    },
    title: "Frankfurt skyline",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Mathias Konrath",
    page: "https://commons.wikimedia.org/wiki/File:Frankfurt_Skyline_at_night_(Unsplash).jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/9/90/Frankfurt_Skyline_at_night_%28Unsplash%29.jpg",
    use: "Homepage popular-destination card for Germany.",
  },
  {
    id: "country-japan",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "টোকিও টাওয়ার ও শহরের আকাশরেখা",
      en: "Tokyo Tower above the city skyline",
    },
    title: "Tokyo skyline with Tokyo Tower",
    provider: "rawpixel",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "rawpixel (public-domain collection)",
    page: "https://www.rawpixel.com/image/6042841/photo-image-background-public-domain-free",
    source:
      "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZmw0MDIzNzU2MzY4MS1pbWFnZS1reWJlaWlhcy5qcGc.jpg",
    use: "Homepage popular-destination card for Japan.",
  },
  {
    id: "country-south-korea",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "হান নদীর পাশে সিউল শহরের আকাশরেখা",
      en: "Seoul skyline along the Han River",
    },
    title: "Seoul skyline along the Han River",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "USAGI_POST",
    page: "https://commons.wikimedia.org/wiki/File:Han_River_Seoul_skyline_Pixabay_1214950.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/c/cc/Han_River_Seoul_skyline_Pixabay_1214950.jpg",
    use: "Homepage popular-destination card for South Korea.",
  },
  {
    id: "country-canada",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "পার্লামেন্ট হিল থেকে দেখা অটোয়ার শহরকেন্দ্রের আকাশরেখা",
      en: "Downtown Ottawa skyline seen from Parliament Hill",
    },
    title: "Downtown Ottawa skyline from Parliament Hill",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Salwa Farwaneh Dameh",
    page: "https://commons.wikimedia.org/wiki/File:Skyline_view_of_Downtown_Ottawa_from_Parliament_Hill_-_July_2010.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/a/ab/Skyline_view_of_Downtown_Ottawa_from_Parliament_Hill_-_July_2010.jpg",
    use: "Homepage popular-destination card for Canada.",
  },
  {
    id: "country-united-kingdom",
    group: "countries",
    widths: [320, 640],
    ratio: 16 / 10,
    quality: 72,
    alt: {
      bn: "অক্সফোর্ডের হার্টফোর্ড কলেজের ‘ব্রিজ অব সাইস’ সেতু",
      en: "The Bridge of Sighs at Hertford College, Oxford",
    },
    title: "The Bridge of Sighs, Hertford College, Oxford",
    provider: "Wikimedia Commons",
    license: "CC0 1.0 (public domain dedication)",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    creator: "Michael D Beckwith",
    page: "https://commons.wikimedia.org/wiki/File:University_Of_Oxford_The_Bridge_Of_Sighs.jpg",
    source:
      "https://upload.wikimedia.org/wikipedia/commons/a/a5/University_Of_Oxford_The_Bridge_Of_Sighs.jpg",
    use: "Homepage popular-destination card for the United Kingdom.",
  },
];

/** ISO 3166-1 alpha-2 codes for the countries whose flags came from flagcdn. */
const FLAGS = ["sa", "ae", "qa", "kw", "om", "bh", "de", "pl", "ro", "hr", "jp", "kr", "my", "sg"];

/**
 * Countries added later use hand-drawn SVG flags instead (`scripts/make-flags.mjs`),
 * so the repository carries no extra third-party artwork and the flags stay
 * sharp at any size. They are listed in the sources document too.
 */
const DRAWN_FLAGS = {
  at: "Austria",
  be: "Belgium",
  ch: "Switzerland",
  cn: "China",
  cz: "Czechia",
  dk: "Denmark",
  fi: "Finland",
  fr: "France",
  ge: "Georgia",
  gr: "Greece",
  hu: "Hungary",
  id: "Indonesia",
  ie: "Ireland",
  it: "Italy",
  lt: "Lithuania",
  lv: "Latvia",
  mv: "Maldives",
  nl: "Netherlands",
  no: "Norway",
  se: "Sweden",
  th: "Thailand",
  tr: "Türkiye",
  vn: "Vietnam",
};

const FLAG_NAMES = {
  sa: "Saudi Arabia",
  ae: "United Arab Emirates",
  qa: "Qatar",
  kw: "Kuwait",
  om: "Oman",
  bh: "Bahrain",
  de: "Germany",
  pl: "Poland",
  ro: "Romania",
  hr: "Croatia",
  jp: "Japan",
  kr: "South Korea",
  my: "Malaysia",
  sg: "Singapore",
};

async function download(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function emitPhoto(photo) {
  const dir = path.join(OUT, photo.group);
  await mkdir(dir, { recursive: true });
  await mkdir(CACHE, { recursive: true });

  const srcFile = path.join(CACHE, `${photo.id}-source.jpg`);
  let buf;
  if (existsSync(srcFile)) {
    buf = await readFile(srcFile);
  } else {
    buf = await download(photo.source);
    await writeFile(srcFile, buf);
  }

  const meta = await sharp(buf).metadata();
  const height = Math.round(photo.widths[0] / photo.ratio);

  for (const width of photo.widths) {
    const out = path.join(dir, `${photo.id}-${width}.webp`);
    await sharp(buf)
      .resize(width, Math.round(width / photo.ratio), { fit: "cover", position: "attention" })
      .webp({ quality: photo.quality, effort: 5 })
      .toFile(out);
  }

  // Baseline placeholder-free fallback: the widest variant doubles as the
  // plain `src`, so every <img> always has a real file behind it.
  const widest = photo.widths[photo.widths.length - 1];
  const fallback = path.join(dir, `${photo.id}.webp`);
  await sharp(buf)
    .resize(widest, Math.round(widest / photo.ratio), { fit: "cover", position: "attention" })
    .webp({ quality: photo.quality, effort: 5 })
    .toFile(fallback);

  return { ...photo, sourceWidth: meta.width, sourceHeight: meta.height, cropHeight: height };
}

async function emitFlags() {
  const dir = path.join(OUT, "flags");
  await mkdir(dir, { recursive: true });
  const done = [];
  for (const code of FLAGS) {
    const file = path.join(dir, `${code}.png`);
    if (!existsSync(file)) {
      await writeFile(file, await download(`https://flagcdn.com/w160/${code}.png`));
    }
    done.push(code);
  }
  return done;
}

function sourcesDoc(results, flags) {
  const rows = results
    .map(
      (p) => `| \`${p.group}/${p.id}\` | ${p.title} | ${p.creator} | ${p.license} | [${p.provider}](${p.page}) | ${p.use} |`
    )
    .join("\n");

  const flagRows = flags
    .map(
      (c) =>
        `| \`flags/${c}.png\` | ${FLAG_NAMES[c]} | [flagcdn.com](https://flagcdn.com/) | Public domain (national flag artwork) | Country flag badge |`
    )
    .join("\n");

  const drawnRows = Object.entries(DRAWN_FLAGS)
    .map(
      ([c, name]) =>
        `| \`flags/${c}.svg\` | ${name} | \`scripts/make-flags.mjs\` (hand-drawn geometry) | Public domain (national flag artwork) | Country flag badge |`
    )
    .join("\n");

  return `# ছবি ও ভিজ্যুয়াল অ্যাসেটের সূত্র (Image Asset Sources)

এই ফাইলে FIWFH ওয়েবসাইটে ব্যবহৃত প্রতিটি ভিজ্যুয়াল অ্যাসেটের উৎস ও লাইসেন্স লিপিবদ্ধ আছে।
নিচের তালিকার ডাউনলোড করা ছবিগুলো **CC0 1.0 (Public Domain Dedication)** — বাণিজ্যিক ব্যবহারসহ
যেকোনো উদ্দেশ্যে অবাধে ব্যবহারযোগ্য, অ্যাট্রিবিউশন বাধ্যতামূলক নয়। তবুও স্বচ্ছতার জন্য স্রষ্টা ও
উৎসের নাম এখানে সংরক্ষণ করা হয়েছে।

> ব্যতিক্রম: হোমপেজের হিরো ছবিটি ডাউনলোড করা বা CC0 নয় — সেটি কাস্টম AI-নির্মিত এবং
> প্রকল্প মালিকের দেওয়া (নিচে আলাদা বিভাগ দেখুন)।

> নিয়ম: কোনো ছবি হটলিংক করা হয় না। ওয়েবসাইট শুধু \`public/images/\`-এ থাকা ফাইল পরিবেশন করে।
> সব ছবি WebP-তে রূপান্তরিত, নির্দিষ্ট অনুপাতে ক্রপ করা এবং একাধিক রেসপন্সিভ প্রস্থে সংরক্ষিত।

## ফটোগ্রাফি

| ফাইল | শিরোনাম | স্রষ্টা | লাইসেন্স | উৎস পৃষ্ঠা | ব্যবহার |
| --- | --- | --- | --- | --- | --- |
${rows}

## AI-নির্মিত হিরো ছবি

হোমপেজের হিরো ব্যাকগ্রাউন্ড একটি **কাস্টম AI-নির্মিত কম্পোজিট**, প্রকল্প মালিকের দেওয়া।
এটি কোনো স্টক ফটোগ্রাফ নয়, কোনো CC0 অ্যাসেট নয়, এবং কোনো তৃতীয় পক্ষের লাইসেন্স এই
ছবিতে প্রযোজ্য নয়। ছবিতে দেখানো ব্যক্তি কোনো নির্দিষ্ট FIWFH কর্মী, গ্রাহক বা সফলতার
গল্পের অংশ নন — Alt টেক্সট ও ক্যাপশনে সেটি স্পষ্ট রাখা হয়েছে।

| ফাইল | বিবরণ | উৎস | লাইসেন্স | ব্যবহার |
| --- | --- | --- | --- | --- |
| \`hero/hero-640.webp\`, \`hero-960.webp\`, \`hero-1280.webp\`, \`hero-1671.webp\`, \`hero.webp\` | ব্যাকপ্যাক পরা তরুণ চাকরিপ্রার্থী, আন্তর্জাতিক ল্যান্ডমার্ক, বিমান ও ড্যাশ-লাইন ফ্লাইট পাথ | প্রকল্প মালিক (AI-নির্মিত, ২০২৬-১১-১৩) | প্রকল্প-মালিকানাধীন; স্টক লাইসেন্স নয় | হোমপেজ হিরো ব্যাকগ্রাউন্ড |

মূল ফাইল \`assets/source/hero-ai-original.jpg\` (1671×941, JPEG) — এটি \`public/\`-এর বাইরে
থাকে, তাই সরাসরি পরিবেশন হয় না। WebP ভ্যারিয়েন্ট তৈরি হয় \`node scripts/encode-hero.mjs\`
দিয়ে। \`scripts/fetch-images.mjs\` এই ছবিটি জানে না, তাই ওই স্ক্রিপ্ট চালালেও হিরো
ওভাররাইট হয় না।

## পতাকা (Flags)

পতাকা রাষ্ট্রীয় প্রতীক, সাধারণত কপিরাইট-মুক্ত। দুইভাবে যোগ করা হয়েছে:

1. প্রথম ১৪টি দেশের পতাকা [flagcdn.com](https://flagcdn.com/) থেকে ISO 3166-1 alpha-2 কোড
   অনুযায়ী \`w160\` আকারে PNG হিসেবে ডাউনলোড করা।
2. পরে যোগ করা ২৩টি দেশের পতাকা **নিজে আঁকা SVG** — \`node scripts/make-flags.mjs\`
   চালালে পুনরায় তৈরি হয়। কোনো তৃতীয় পক্ষের ফাইল বা ডাউনলোড নেই, তাই ছোট ফাইল
   এবং যেকোনো স্ক্রিনে ঝকঝকে।

দুটোই দেশের কার্ড ও পেজের হেডারে ছোট ব্যাজ হিসেবে ব্যবহৃত হয়। অজানা কোনো কোড এলে
\`flags/_generic.svg\` ফলব্যাক দেখায় — ভাঙা ছবি কখনো দেখায় না।

| ফাইল | দেশ | উৎস | লাইসেন্স | ব্যবহার |
| --- | --- | --- | --- | --- |
${flagRows}
${drawnRows}

## নিজে তৈরি করা SVG ইলাস্ট্রেশন

গাইড কার্ডের থাম্বনেইল এবং কয়েকটি সেকশন আইকন **মূল SVG** হিসেবে \`public/images/guides/\` ও
\`src/components/icons/\`-এ রাখা হয়েছে। এগুলো কোনো তৃতীয় পক্ষের কাজ নয়, তাই কোনো বাহ্যিক
লাইসেন্স বা অ্যাট্রিবিউশন প্রয়োজন নেই।

## নতুন ছবি যোগ করার নিয়ম

1. ছবিটি অবশ্যই CC0, পাবলিক ডোমেইন বা স্পষ্টভাবে বাণিজ্যিক ব্যবহারের অনুমতিপ্রাপ্ত হতে হবে।
2. ওয়াটারমার্কযুক্ত, নকল বা সন্দেহজনক উৎসের ছবি ব্যবহার করা যাবে না।
3. \`scripts/fetch-images.mjs\`-এর \`PHOTOS\` তালিকায় এন্ট্রি যোগ করুন (উৎস URL, লাইসেন্স, alt টেক্সট)।
4. \`node scripts/fetch-images.mjs\` চালান — এটি WebP ভ্যারিয়েন্ট তৈরি করে এবং এই ফাইলটি নিজে থেকেই হালনাগাদ করে।
5. ছবির বিষয়বস্তু যেন পাশের তথ্যের সাথে সাংঘর্ষিক না হয় তা চোখে দেখে যাচাই করুন।

_এই ফাইলটি \`scripts/fetch-images.mjs\` দ্বারা স্বয়ংক্রিয়ভাবে তৈরি হয়। হাতে সম্পাদনা করলে পরবর্তী রানে মুছে যাবে।_
`;
}

async function main() {
  await mkdir(OUT, { recursive: true });

  /* `--docs-only` rewrites the sources document from the lists above without
     re-encoding a single photograph. Useful after adding a country or a flag. */
  if (process.argv.includes("--docs-only")) {
    const flags = await emitFlags();
    await writeFile(path.join(ROOT, "docs", "IMAGE_ASSET_SOURCES.md"), sourcesDoc(PHOTOS, flags), "utf8");
    console.log("docs/IMAGE_ASSET_SOURCES.md regenerated (images untouched)");
    return;
  }

  const results = [];
  /* `--only=countries` re-encodes just one group, so adding a handful of photos
     does not rewrite every existing WebP file. The sources document is still
     generated from the complete list. */
  const only = (process.argv.find((a) => a.startsWith("--only=")) ?? "").split("=")[1];
  const selected = only ? PHOTOS.filter((p) => p.group === only) : PHOTOS;
  if (selected.length === 0) throw new Error(`--only=${only} matched no photo group`);

  for (const photo of selected) {
    process.stdout.write(`  ${photo.group}/${photo.id} ... `);
    const info = await emitPhoto(photo);
    results.push(info);
    console.log(`ok (${info.sourceWidth}x${info.sourceHeight} → ${info.widths.join("/")})`);
  }

  process.stdout.write("  flags ... ");
  const flags = await emitFlags();
  console.log(`ok (${flags.length})`);

  await writeFile(path.join(ROOT, "docs", "IMAGE_ASSET_SOURCES.md"), sourcesDoc(PHOTOS, flags), "utf8");
  console.log("  docs/IMAGE_ASSET_SOURCES.md updated");

  const total = results.reduce((n, p) => n + p.widths.length + 1, 0) + flags.length;
  console.log(`\nDone. ${total} files written to public/images/.`);
}

main().catch((err) => {
  console.error("\nImage pipeline failed:", err.message);
  process.exit(1);
});
