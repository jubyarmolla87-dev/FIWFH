/**
 * Evidence-first career readiness analysis.
 *
 * It compares what a user supplied with verified FIWFH occupation data. It
 * never invents a requirement, never compares countries, and never labels a
 * person eligible or ineligible.
 */
import { MAX_CAREER_FIELD, type CareerProfile } from './user-store.ts';
import type { Occupation } from '../data/occupations.ts';
import type { CountryOccupation } from '../data/country-occupations.ts';
import { deriveClaimSet } from '../data/evidence.ts';
import { REVIEW_POLICIES } from '../data/review-policies.ts';
import { getCountry } from '../data/countries.ts';

export interface AnalysisItem {
  label: string;
  value: string;
  status: 'provided' | 'verified' | 'unknown' | 'not-verified';
  evidenceUrl?: string;
}

export interface CareerAnalysis {
  provided: AnalysisItem[];
  matched: AnalysisItem[];
  gaps: AnalysisItem[];
  disclaimer: string;
}

export type CareerInputIssue = 'no-occupation' | 'too-long' | null;

/** Client-side validation; the caller renders the bilingual message. */
export function validateCareerInput(profile: CareerProfile): CareerInputIssue {
  for (const field of INPUT_FIELDS) {
    const value = profile[field.key];
    if (typeof value === 'string' && value.length > MAX_CAREER_FIELD) return 'too-long';
  }
  if (profile.targetOccupations.length === 0) return 'no-occupation';
  return null;
}

const INPUT_FIELDS: { key: keyof CareerProfile; bn: string; en: string }[] = [
  { key: 'education', bn: 'শিক্ষা', en: 'Education' },
  { key: 'qualifications', bn: 'যোগ্যতা', en: 'Qualifications' },
  { key: 'experience', bn: 'অভিজ্ঞতা', en: 'Experience' },
  { key: 'skills', bn: 'দক্ষতা', en: 'Skills' },
  { key: 'languages', bn: 'ভাষা দক্ষতা', en: 'Language ability' },
  { key: 'licenses', bn: 'লাইসেন্স ও নিবন্ধন', en: 'Licenses and registration' },
];

export function analyseCareer(
  profile: CareerProfile,
  occupations: Occupation[],
  countryProfiles: CountryOccupation[],
  today: string,
  lang: 'bn' | 'en',
): CareerAnalysis {
  const L = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const provided: AnalysisItem[] = [];
  const gaps: AnalysisItem[] = [];

  for (const field of INPUT_FIELDS) {
    const value = typeof profile[field.key] === 'string' ? (profile[field.key] as string).trim() : '';
    const label = lang === 'bn' ? field.bn : field.en;
    provided.push({
      label,
      value: value || L('দেওয়া হয়নি', 'Not provided'),
      status: value ? 'provided' : 'unknown',
    });
    if (!value) gaps.push({ label, value: L('তথ্য দেওয়া হয়নি', 'No information provided'), status: 'unknown' });
  }

  const matched: AnalysisItem[] = [];
  for (const occupationId of profile.targetOccupations) {
    const occupation = occupations.find((o) => o.id === occupationId);
    if (!occupation) {
      matched.push({
        label: L('লক্ষ্য পেশা', 'Target occupation'),
        value: occupationId,
        status: 'not-verified',
      });
      continue;
    }
    const status = deriveClaimSet(occupation.identity, REVIEW_POLICIES['occupation-identity'], today);
    matched.push({
      label: L('পেশার পরিচয়', 'Occupation identity'),
      value: lang === 'bn' ? occupation.name.bn : occupation.name.en,
      status: status === 'verified' || status === 'corroborated' ? 'verified' : 'not-verified',
      ...(occupation.identity.refs[0] ? { evidenceUrl: occupation.identity.refs[0].url } : {}),
    });

    for (const countryId of profile.targetCountries) {
      const country = getCountry(countryId);
      const countryName = country ? (lang === 'bn' ? country.nameBn : country.nameEn) : countryId;
      const cp = countryProfiles.find((p) => p.occupationId === occupationId && p.countryId === countryId);
      if (!cp) {
        gaps.push({
          label: `${countryName} — ${lang === 'bn' ? occupation.name.bn : occupation.name.en}`,
          value: L('এই দেশে পেশার কোনো যাচাইকৃত তথ্য FIWFH-এ নেই', 'No verified FIWFH occupation information for this country'),
          status: 'unknown',
        });
        continue;
      }
      const fields = [
        ['qualifications', L('যোগ্যতা', 'Qualifications')],
        ['experience', L('অভিজ্ঞতা', 'Experience')],
        ['language', L('ভাষা', 'Language')],
        ['licensing', L('লাইসেন্সিং', 'Licensing')],
      ] as const;
      for (const [key, labelText] of fields) {
        const field = cp[key];
        if (!field) {
          gaps.push({ label: `${countryName} — ${labelText}`, value: L('প্রমাণ নেই', 'No evidence'), status: 'unknown' });
          continue;
        }
        const status = deriveClaimSet(field.evidence, REVIEW_POLICIES[field.policyId], today);
        if (status === 'verified' || status === 'corroborated') {
          matched.push({
            label: `${countryName} — ${labelText}`,
            value: typeof field.value === 'string' ? field.value : JSON.stringify(field.value),
            status: 'verified',
            ...(field.evidence.refs[0] ? { evidenceUrl: field.evidence.refs[0].url } : {}),
          });
        } else {
          gaps.push({ label: `${countryName} — ${labelText}`, value: L('যাচাই করা হয়নি', 'Not verified'), status: 'not-verified' });
        }
      }
    }
  }

  if (!profile.targetOccupations.length) {
    gaps.push({ label: L('লক্ষ্য পেশা', 'Target occupation'), value: L('কোনো পেশা নির্বাচন করা হয়নি', 'No occupation selected'), status: 'unknown' });
  }

  return {
    provided,
    matched,
    gaps,
    disclaimer: L(
      'এটি কোনো চাকরি, ভিসা বা যোগ্যতার সিদ্ধান্ত নয়। প্রতিটি তথ্য মূল সোর্সে নিশ্চিত করুন।',
      'This is not a job, visa or eligibility decision. Confirm every item on the original source.',
    ),
  };
}
