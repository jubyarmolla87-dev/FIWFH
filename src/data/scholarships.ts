/**
 * Verified scholarship programmes relevant to Bangladeshi applicants.
 *
 * Every entry was checked against the programme's official page on
 * `lastCheckedAt`. Only facts stated on that official page are recorded:
 * a concrete ISO `deadline` appears only where the official calendar or
 * timeline publishes one for the next cycle; otherwise `deadline` is null
 * and `deadlineNote` explains where the current date is announced. FIWFH
 * does not offer these scholarships — আবেদন সবসময় official link থেকে।
 *
 * To refresh an entry: re-open `applyUrl`, update the facts and
 * `lastCheckedAt` together. Tests pin official-host allowlists so a
 * guessed or third-party link can never ship here.
 */

export interface Scholarship {
  id: string;
  name: string;
  /** Registry country id, or null for multi-country programmes. */
  countryId: string | null;
  countriesLabel: { bn: string; en: string };
  levelsLabel: { bn: string; en: string };
  /** Next known application deadline (YYYY-MM-DD) or null when the
   *  official cycle date is announced elsewhere / has closed. */
  deadline: string | null;
  deadlineNote: { bn: string; en: string };
  eligibility: { bn: string; en: string };
  covers: { bn: string; en: string };
  /** Official application/info page. */
  applyUrl: string;
  lastCheckedAt: string;
}

export const SCHOLARSHIPS: Scholarship[] = [
  {
    id: 'chevening',
    name: 'Chevening Scholarship',
    countryId: 'united-kingdom',
    countriesLabel: { bn: 'যুক্তরাজ্য', en: 'United Kingdom' },
    levelsLabel: { bn: 'মাস্টার্স (এক বছর)', en: "Master's (one year)" },
    deadline: null,
    deadlineNote: {
      bn: '2027–28 cycle-এর আবেদন October 2026-এ বন্ধ হয়েছে। পরের cycle-এর তারিখ official timeline-এ ঘোষণা হবে।',
      en: 'Applications for the 2027–28 cycle closed in October 2026. The next cycle dates will be announced on the official timeline.',
    },
    eligibility: {
      bn: 'যুক্তরাজ্যে এক বছরের মাস্টার্সের জন্য outstanding emerging leaders খোঁজা হয়। স্নাতক সার্টিফিকেট ও কাজের অভিজ্ঞতাসহ যোগ্যতার শর্ত official eligibility page-এ যাচাই করুন।',
      en: "For a one-year master's in the UK, aimed at outstanding emerging leaders. Check the degree and work-experience requirements on the official eligibility page.",
    },
    covers: {
      bn: 'কোর্স ফি ও অন্যান্য সুবিধার বিস্তারিত official apply page-এ দেখুন।',
      en: 'See the official apply page for course fees and what else the award covers.',
    },
    applyUrl: 'https://www.chevening.org/apply/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'turkiye-scholarships',
    name: 'Türkiye Scholarships',
    countryId: 'turkey',
    countriesLabel: { bn: 'তুরস্ক', en: 'Türkiye' },
    levelsLabel: {
      bn: 'Associate, স্নাতক, মাস্টার্স, PhD ও গবেষণা',
      en: "Associate, bachelor's, master's, PhD and research",
    },
    deadline: '2027-02-20',
    deadlineNote: {
      bn: 'সাধারণ আবেদনকাল প্রতি বছর 10 জানুয়ারি – 20 ফেব্রুয়ারি (official calendar)।',
      en: 'General application period every year, 10 January – 20 February (official calendar).',
    },
    eligibility: {
      bn: 'প্রতিযোগিতামূলক ও merit-based — academic excellence-এর ওপর জোর দেওয়া হয় (official site)।',
      en: 'Competitive and merit-based, with strong emphasis on academic excellence (official site).',
    },
    covers: {
      bn: 'Monthly stipend, থাকার ব্যবস্থা, health insurance, flight ticket ও language course-এর সুবিধা official site-এ তালিকাভুক্ত।',
      en: 'Monthly stipend, accommodation, health insurance, flight ticket and a language course are listed on the official site.',
    },
    applyUrl: 'https://www.turkiyeburslari.gov.tr/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'stipendium-hungaricum',
    name: 'Stipendium Hungaricum Scholarship',
    countryId: 'hungary',
    countriesLabel: { bn: 'হাঙ্গেরি', en: 'Hungary' },
    levelsLabel: { bn: 'BA/BSc, MA/MSc ও Doctoral', en: 'BA/BSc, MA/MSc and doctoral' },
    deadline: '2027-01-15',
    deadlineNote: {
      bn: 'Tempus Public Foundation ও sending partner — দুই জায়গাতেই আবেদন জমা দেওয়ার deadline। বছরে একবারই আবেদন হয়।',
      en: 'Deadline for submitting to both the Tempus Public Foundation and the sending partner. One application round per year.',
    },
    eligibility: {
      bn: 'আবেদনকারীকে নিজ দেশের sending partner-এর মাধ্যমে nominate হতে হবে; সরাসরি university-তে আবেদন হয় না (official FAQ)।',
      en: 'Applicants must be nominated through their home country’s sending partner; applying straight to a university is not possible (official FAQ).',
    },
    covers: {
      bn: 'Monthly stipend ও accommodation contribution host university-এর মাধ্যমে দেওয়া হয়; বিস্তারিত Call for Applications-এ।',
      en: 'Monthly stipend and accommodation contribution are arranged through the host university; details in the Call for Applications.',
    },
    applyUrl: 'https://stipendiumhungaricum.hu/apply/',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'erasmus-mundus',
    name: 'Erasmus Mundus Joint Masters',
    countryId: null,
    countriesLabel: { bn: 'ইউরোপের একাধিক দেশ', en: 'Several European countries' },
    levelsLabel: { bn: 'Joint Masters', en: 'Joint Masters' },
    deadline: null,
    deadlineNote: {
      bn: 'সাধারণত October–January-এর মধ্যে আবেদন করতে হয় (official page); প্রতিটি programme-এর নিজস্ব তারিখ catalogue-এ দেখুন।',
      en: 'In most cases applications are submitted between October and January (official page); each programme’s own dates are in the catalogue.',
    },
    eligibility: {
      bn: "স্নাতক ডিগ্রি থাকতে হবে, অথবা স্নাতকের শেষ বর্ষে থাকলে আবেদন করা যায় — degree programme শুরুর আগেই পাশ করতে হবে (official page)।",
      en: "You must hold a bachelor's degree, or be in your last year of bachelor studies and graduate before the programme starts (official page).",
    },
    covers: {
      bn: 'সেরা শিক্ষার্থীদের full scholarship: participation cost, travel, visa ও living allowance (official page)।',
      en: 'Full scholarships for the best-ranked students cover participation costs and contribute to travel, visa and a living allowance (official page).',
    },
    applyUrl: 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',
    lastCheckedAt: '2026-12-15',
  },
  {
    id: 'mext-japan',
    name: 'Japanese Government (MEXT) Scholarship',
    countryId: 'japan',
    countriesLabel: { bn: 'জাপান', en: 'Japan' },
    levelsLabel: { bn: 'বিস্তারিত official পেজে', en: 'Details on the official page' },
    deadline: null,
    deadlineNote: {
      bn: 'তারিখ ও আবেদনের ধাপ official scholarships পেজে যাচাই করুন।',
      en: 'Check dates and the application steps on the official scholarships page.',
    },
    eligibility: {
      bn: 'যোগ্যতা ও ক্যাটাগরির বিস্তারিত official scholarships পেজে দেখুন।',
      en: 'See the official scholarships page for eligibility and categories.',
    },
    covers: {
      bn: 'কভারেজের বিস্তারিত official scholarships পেজে দেখুন।',
      en: 'See the official scholarships page for what is covered.',
    },
    applyUrl: 'https://www.studyinjapan.go.jp/en/planning/scholarships/',
    lastCheckedAt: '2026-12-15',
  },
];

export function getScholarship(id: string): Scholarship | undefined {
  return SCHOLARSHIPS.find((s) => s.id === id);
}
