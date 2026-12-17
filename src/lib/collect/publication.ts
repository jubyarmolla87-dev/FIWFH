/**
 * Publication gate for collected jobs.
 *
 * Collection success is never publication approval. The gate is intentionally
 * strict enough that raw ATS records cannot become public without human work.
 */
import type { JobSource } from '../../data/job-sources.ts';
import { isValidDateString } from '../../utils/dates.ts';
import type { NormalizedJob } from './normalize.ts';

export interface PublicationDecision {
  ok: boolean;
  reasons: string[];
}

export interface PublicationInput {
  job: NormalizedJob;
  source: JobSource;
  isDuplicate: boolean;
  today: string;
  validCountries?: Set<string>;
}

export function validatePublication(input: PublicationInput): PublicationDecision {
  const { job, source } = input;
  const reasons: string[] = [];

  if (!source.enabled) reasons.push('source is disabled');
  if (source.trustLevel !== 'trusted') reasons.push('source is not trusted');
  if (source.reviewRequired) reasons.push('source still requires review');
  if (!job.humanApproved) reasons.push('no human approval for this record');

  for (const [field, value] of [
    ['title.bn', job.title.bn],
    ['title.en', job.title.en],
    ['occupation.bn', job.occupation.bn],
    ['occupation.en', job.occupation.en],
    ['summary.bn', job.summary.bn],
    ['summary.en', job.summary.en],
  ] as const) {
    if (!value || !value.trim()) reasons.push(`${field} is empty`);
  }

  try {
    const url = new URL(job.applicationUrl);
    if (url.protocol !== 'https:') reasons.push('application URL is not https');
  } catch {
    reasons.push('application URL is invalid');
  }

  if (input.validCountries && !input.validCountries.has(job.country)) {
    reasons.push(`unknown country ${job.country}`);
  }
  if (input.isDuplicate) reasons.push('duplicate of an existing listing');
  if (job.deadline) {
    if (!isValidDateString(job.deadline)) reasons.push('deadline is not a valid date');
    else if (job.deadline < input.today) reasons.push('deadline has passed');
  }

  // Any claim field must carry its own evidence. Normalization never sets one,
  // so a future adapter that guesses salary or visa data is rejected here.
  for (const [field, value] of [
    ['salary', job.salaryMin],
    ['visaSupport', job.visaSupport],
    ['internationalApplicants', job.internationalApplicants],
    ['education', job.education],
    ['languageRequirement', job.languageRequirement],
    ['licensing', job.licensing],
  ] as const) {
    if (value !== undefined) reasons.push(`${field} has no attached evidence`);
  }

  return { ok: reasons.length === 0, reasons };
}
