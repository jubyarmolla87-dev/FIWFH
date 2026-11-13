export interface OfficialSource {
  id: string;
  nameBn: string;
  nameEn: string;
  url: string;
  /** What this source is used for. */
  purposeBn: string;
  purposeEn: string;
  /**
   * `false` means the owner/reviewer has not yet confirmed the live URL.
   * The UI must show a "link not yet confirmed" note for these entries.
   */
  urlConfirmed: boolean;
}

/**
 * Directory of official sources referenced across the site.
 * Never add a URL here without opening it first and confirming it works.
 */
export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    id: 'bmet',
    nameBn: 'জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো (BMET)',
    nameEn: 'Bureau of Manpower, Employment and Training (BMET)',
    url: 'https://bmet.gov.bd/',
    purposeBn:
      'বিদেশে কর্মী পাঠানোর সরকারি নিয়ন্ত্রক সংস্থা। এজেন্সির লাইসেন্স ও সরকারি প্রক্রিয়া এখানেই যাচাই করতে হয়।',
    purposeEn:
      'The government regulator for overseas employment. Agency licences and official procedures are checked here.',
    /* Opened 2026-11-13 in Chromium: 200, title "হোম | জনশক্তি কর্মসংস্থান ও প্রশিক্ষণ ব্যুরো". */
    urlConfirmed: true,
  },
  {
    id: 'boesl',
    nameBn: 'বাংলাদেশ ওভারসিজ এমপ্লয়মেন্ট অ্যান্ড সার্ভিসেস লিমিটেড (BOESL)',
    nameEn: 'Bangladesh Overseas Employment and Services Limited (BOESL)',
    url: 'https://boesl.gov.bd/',
    purposeBn: 'সরকারি চ্যানেলে বিদেশে চাকরি পাঠানোর প্রতিষ্ঠান। এখানে সরাসরি নিবন্ধন করা যায়।',
    purposeEn: 'Handles government-channel overseas recruitment. Workers can register directly.',
    /* Opened 2026-11-13 in Chromium: 200, title "হোম | বাংলাদেশ ওভারসিজ এমপ্লয়মেন্ট অ্যান্ড সার্ভিসেস লিঃ". */
    urlConfirmed: true,
  },
  {
    id: 'raims',
    nameBn: 'BMET RAIMS (রিক্রুটিং এজেন্সি তথ্য ব্যবস্থাপনা)',
    nameEn: 'BMET RAIMS (Recruiting Agents Information System)',
    /* The old host `raims.bmet.gov.bd` no longer answers (connection timeout on
       2026-11-13). This address is the one BMET's own homepage links to as
       "রিক্রুটিং এজেন্সির তালিকা"; it returned 200 with the licence list. */
    url: 'https://raims.oep.gov.bd/agencies',
    purposeBn: 'রিক্রুটিং এজেন্সির লাইসেন্স ও অনুমোদন যাচাই করার সরকারি ব্যবস্থা।',
    purposeEn: 'Official system for checking a recruiting agency licence and approvals.',
    urlConfirmed: true,
  },
];

export const getSource = (id: string): OfficialSource | undefined =>
  OFFICIAL_SOURCES.find((s) => s.id === id);
