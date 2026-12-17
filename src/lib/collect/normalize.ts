/**
 * Maps a raw collected job onto FIWFH's existing job vocabulary.
 *
 * Normalization never invents a fact. Fields the source did not state stay
 * undefined; bilingual copy is left incomplete on purpose so the publication
 * gate cannot publish machine-generated or untranslated content.
 */
import type { JobSource } from '../../data/job-sources.ts';
import type { RawJob } from '../collectors/types.ts';

export interface NormalizedJob {
  id: string;
  sourceId: string;
  providerJobId: string;
  country: string;
  employerName: string;
  title: { bn: string; en: string };
  occupation: { bn: string; en: string };
  summary: { bn: string; en: string };
  jobType: 'full-time';
  applicationUrl: string;
  originalSourceUrl: string;
  publishedAt?: string;
  deadline?: string;
  city?: string;
  collectedAt: string;
  /** Evidence that the listing appeared at the source, not evidence for claims. */
  sourceEvidence: {
    url: string;
    accessedAt: string;
    covers: 'source listing availability';
  };
  /** Human-set only. Automation must never set this to true. */
  humanApproved: boolean;
  /** Deliberately absent: collected text is not a salary/visa/eligibility claim. */
  salaryMin?: number;
  visaSupport?: string;
  internationalApplicants?: string;
  education?: string;
  languageRequirement?: string;
  licensing?: string;
}

function slugPart(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function normalize(raw: RawJob, source: JobSource): NormalizedJob {
  return {
    id: `${source.id}-${slugPart(raw.providerJobId) || 'unknown'}`,
    sourceId: source.id,
    providerJobId: raw.providerJobId,
    country: source.country,
    employerName: raw.employerName || source.employerName,
    title: { bn: '', en: raw.title },
    occupation: { bn: '', en: '' },
    summary: {
      bn: '',
      en: (raw.description ?? '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    },
    jobType: 'full-time',
    applicationUrl: raw.absoluteUrl,
    originalSourceUrl: source.sourceUrl,
    ...(raw.publishedAt ? { publishedAt: raw.publishedAt } : {}),
    ...(raw.deadline ? { deadline: raw.deadline } : {}),
    ...(raw.location ? { city: raw.location } : {}),
    collectedAt: raw.collectedAt,
    sourceEvidence: {
      url: source.sourceUrl,
      accessedAt: raw.collectedAt.slice(0, 10),
      covers: 'source listing availability',
    },
    humanApproved: false,
  };
}
