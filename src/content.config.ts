import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { REGION_IDS } from './data/regions';
import { getRouteCategory, getWorkRoute } from './data/work-routes';

/* -------------------------------------------------------------------------
 * Shared building blocks
 * ---------------------------------------------------------------------- */

/**
 * A calendar date stored as YYYY-MM-DD.
 * YAML turns unquoted `2026-12-20` into a Date object, so both forms are
 * accepted and normalised to the same string representation.
 */
const isoDate = z
  .union([z.string(), z.date()])
  .transform((value) => (typeof value === 'string' ? value : value.toISOString().slice(0, 10)))
  .refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), {
    message: 'Date must be a valid YYYY-MM-DD calendar date',
  });

const sourceSchema = z.object({
  /** Human readable name of the source, e.g. "BMET" or "Employer careers page". */
  title: z.string().min(2),
  url: z.url(),
  type: z.enum(['employer', 'government', 'agency', 'other']),
  /** ISO date the reviewer opened the source. */
  accessedAt: isoDate,
  /** Which specific claims this source supports. */
  claims: z.string().optional(),
});

const localizedText = z.object({
  bn: z.string().min(1),
  en: z.string().min(1),
});

/**
 * Accepts either a plain string (used verbatim in both languages) or a
 * `{ bn, en }` pair, and always yields the pair. A plain string keeps older
 * records valid, but anything a reader sees should be a proper pair.
 */
const bilingual = z
  .union([z.string().min(1), localizedText])
  .transform((value) => (typeof value === 'string' ? { bn: value, en: value } : value));

/* -------------------------------------------------------------------------
 * Jobs
 * ---------------------------------------------------------------------- */

const jobSchema = z
  .object({
    /* identity ------------------------------------------------------- */
    status: z.enum(['draft', 'published']).default('draft'),
    verification: z.enum(['A', 'B', 'C']),
    title: localizedText,
    originalTitle: z.string().optional(),
    occupation: localizedText,
    /** Optional, evidence-backed link to the global occupation registry. */
    occupationId: z.string().optional(),
    mappingEvidence: z.string().optional(),
    sector: z.string(),
    /* The enum is derived from the region registry, so adding a region there
       cannot leave the job schema behind. */
    region: z.enum(REGION_IDS),
    country: z.string(),
    city: bilingual.optional(),

    /* vacancy -------------------------------------------------------- */
    jobType: z.enum(['full-time', 'contract', 'seasonal', 'part-time']),
    vacancies: z.number().int().positive().optional(),
    contractMonths: z.number().int().positive().optional(),
    contractNote: localizedText.optional(),

    /* employer ------------------------------------------------------- */
    employerName: z.string().min(2),
    employerWebsite: z.url().optional(),
    employerEvidence: z.string().optional(),

    /* salary --------------------------------------------------------- */
    salaryMin: z.number().nonnegative().optional(),
    salaryMax: z.number().nonnegative().optional(),
    currency: z.string().length(3).optional(),
    salaryPeriod: z.enum(['month', 'year', 'day', 'hour']).default('month'),
    salaryGross: z.boolean().optional(),
    bdtEstimate: z.number().positive().optional(),
    exchangeRate: z.number().positive().optional(),
    exchangeRateSource: z.string().optional(),
    exchangeRateDate: isoDate.optional(),

    /* benefits ------------------------------------------------------- */
    overtime: localizedText.optional(),
    accommodation: z.enum(['provided', 'allowance', 'not-provided', 'unknown']).default('unknown'),
    meals: z.enum(['provided', 'allowance', 'not-provided', 'unknown']).default('unknown'),
    transport: z.enum(['provided', 'allowance', 'not-provided', 'unknown']).default('unknown'),
    airfare: z.enum(['employer', 'employee', 'shared', 'unknown']).default('unknown'),

    /* requirements --------------------------------------------------- */
    ageMin: z.number().int().min(16).max(70).optional(),
    ageMax: z.number().int().min(16).max(70).optional(),
    education: localizedText.optional(),
    experience: localizedText.optional(),
    languageRequirement: localizedText.optional(),
    /**
     * Structured form of the requirement above. The free sentence stays for
     * readers; this array drives the language filter, the card chips and the
     * homepage language list. Codes must exist in `src/data/languages.ts`.
     */
    languages: z
      .array(
        z.object({
          code: z.string().min(2).max(5),
          level: z
            .enum(['none', 'basic', 'conversational', 'fluent', 'native', 'certified'])
            .default('basic'),
          certificate: z.string().optional(),
          note: localizedText.optional(),
        }),
      )
      .default([]),
    skills: z.array(bilingual).default([]),
    /** Only set when the original advertisement explicitly states it. */
    gender: z.enum(['any', 'male', 'female', 'unknown']).default('unknown'),

    /* eligibility ----------------------------------------------------- */
    /**
     * Whether the advertisement says who may apply.
     *
     * `explicitly-open` is a claim about the source, so it must be backed by a
     * short quotation in `eligibilityEvidence`. `restricted` means the source
     * names a group the reader is unlikely to belong to (citizens, permanent
     * residents, EU nationals only). `unclear` is the honest default.
     */
    eligibility: z.enum(['explicitly-open', 'unclear', 'restricted']).default('unclear'),
    eligibilityEvidence: z.string().optional(),
    /** Highest formal qualification the source asks for, when it says so. */
    qualificationLevel: z.enum(['none', 'secondary', 'vocational', 'degree']).optional(),
    qualificationEvidence: z.string().optional(),

    /* application ---------------------------------------------------- */
    visaType: localizedText.optional(),

    /**
     * Structured, evidence-backed answers to the three questions readers ask
     * most. Every value defaults to the honest "unknown" so a record can never
     * silently claim more than its source says.
     */
    internationalApplicants: z.enum(['open', 'restricted', 'unknown']).default('unknown'),
    internationalEvidence: z.string().optional(),
    bangladeshEligible: z.enum(['yes', 'no', 'unknown']).default('unknown'),
    bangladeshEvidence: z.string().optional(),
    visaSupport: z
      .enum(['employer-assisted', 'not-stated', 'not-available'])
      .default('not-stated'),
    visaEvidence: z.string().optional(),
    experienceLevel: z.enum(['entry', 'mid', 'senior']).optional(),
    /** Shown when the source excludes overseas applicants. */
    restrictionNote: localizedText.optional(),
    /** Why this record received its verification level. */
    sourceKind: z
      .enum(['employer', 'government', 'recognized-platform', 'aggregator'])
      .default('employer'),

    /* work route ----------------------------------------------------- */
    /**
     * Which verified route in `src/data/work-routes.ts` this vacancy sits on.
     *
     * Optional on purpose: a real job whose visa route has not been checked is
     * left unmapped rather than attached to a route that merely looks close.
     * The route page, the country page and the job page all read the mapping
     * from here, so a route can never list a job that does not point back.
     */
    workRoute: z.string().optional(),
    /** Category id inside that route, e.g. `construction`. */
    workCategory: z.string().optional(),
    documents: z.array(localizedText).default([]),
    applicationUrl: z.url().optional(),
    /** Original wording that supports the advertised salary figure. */
    salaryEvidence: z.string().optional(),
    /** What the application URL actually is. Never auto-promoted to a direct
     * application link by the UI — see utils/application-destinations.ts. */
    applicationDestinationType: z
      .enum([
        'direct-employer-vacancy',
        'employer-career-page',
        'verified-third-party',
        'aggregator-listing',
        'news-or-article',
        'source-only',
        'broken-or-expired',
      ])
      .default('source-only'),
    applicationUrlCheckedAt: isoDate.optional(),
    applicationNote: localizedText.optional(),
    deadline: isoDate.optional(),
    /** Set when the employer has closed the vacancy; never shown as active. */
    closedAt: isoDate.optional(),
    deadlineTimezone: z.string().default('Asia/Dhaka'),
    deadlineNote: localizedText.optional(),
    bmetNote: localizedText.optional(),
    govtCostNote: localizedText.optional(),

    /* copy ----------------------------------------------------------- */
    summary: localizedText,
    searchAliases: z.array(z.string()).default([]),

    /* verification --------------------------------------------------- */
    sources: z.array(sourceSchema).min(1),
    lastVerifiedAt: isoDate,
    reviewDueAt: isoDate.optional(),

    /* editorial ------------------------------------------------------ */
    ownerApproved: z.boolean().default(false),
    publishedAt: isoDate,
    lastUpdatedAt: isoDate.optional(),

    /* flags ---------------------------------------------------------- */
    sponsored: z.boolean().default(false),
    sponsorshipLabel: z.string().optional(),
    demo: z.boolean().default(false),
  })
  .superRefine((job, ctx) => {
    if (job.occupationId && !job.mappingEvidence) {
      ctx.addIssue({
        code: 'custom',
        path: ['mappingEvidence'],
        message: 'occupationId requires a mappingEvidence quote from the job source',
      });
    }
    if (job.demo && job.occupationId) {
      ctx.addIssue({
        code: 'custom',
        path: ['occupationId'],
        message: 'a demo record cannot be mapped to an occupation',
      });
    }
    // Eligibility and visa claims are statements about the source, so each
    // affirmative/restrictive value must quote the evidence it came from.
    if (
      (job.internationalApplicants === 'open' ||
        job.internationalApplicants === 'restricted') &&
      !job.internationalEvidence
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['internationalEvidence'],
        message: 'internationalApplicants requires an internationalEvidence quotation',
      });
    }
    if (job.bangladeshEligible === 'yes' && !job.bangladeshEvidence) {
      ctx.addIssue({
        code: 'custom',
        path: ['bangladeshEvidence'],
        message: 'bangladeshEligible: yes requires bangladeshEvidence quoting the source',
      });
    }
    if (job.visaSupport === 'employer-assisted' && !job.visaEvidence) {
      ctx.addIssue({
        code: 'custom',
        path: ['visaEvidence'],
        message: 'visaSupport: employer-assisted requires a visaEvidence quotation',
      });
    }
    // A restricted posting must say why, in the reader's language.
    if (job.internationalApplicants === 'restricted' && !job.restrictionNote) {
      ctx.addIssue({
        code: 'custom',
        path: ['restrictionNote'],
        message: 'internationalApplicants: restricted requires a restrictionNote',
      });
    }
    // Salary ranges must be coherent when both ends are present.
    if (
      job.salaryMin !== undefined &&
      job.salaryMax !== undefined &&
      job.salaryMax < job.salaryMin
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'salaryMax must be greater than or equal to salaryMin',
      });
    }
    // A published job must carry an explicit human approval flag.
    if (job.status === 'published' && !job.ownerApproved) {
      ctx.addIssue({
        code: 'custom',
        path: ['ownerApproved'],
        message: 'A published job requires ownerApproved: true',
      });
    }
    // Level C must never be published.
    if (job.status === 'published' && job.verification === 'C') {
      ctx.addIssue({
        code: 'custom',
        path: ['verification'],
        message: 'Verification level C can never be published',
      });
    }
    // "Anyone may apply" is a claim about the source, so it needs a quotation.
    if (job.eligibility === 'explicitly-open' && !job.eligibilityEvidence) {
      ctx.addIssue({
        code: 'custom',
        path: ['eligibilityEvidence'],
        message: 'eligibility: explicitly-open requires eligibilityEvidence quoting the source',
      });
    }
    // Likewise, a qualification level must point at what the source says.
    if (job.qualificationLevel && !job.qualificationEvidence) {
      ctx.addIssue({
        code: 'custom',
        path: ['qualificationEvidence'],
        message: 'qualificationLevel requires qualificationEvidence quoting the source',
      });
    }
    // A real (non-demo) published job needs an application destination.
    if (job.status === 'published' && !job.demo && !job.applicationUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['applicationUrl'],
        message: 'A published real job requires an applicationUrl',
      });
    }
    // Work-route mappings must resolve, and must agree with the job's country.
    // A dangling id would otherwise render an empty route page.
    if (job.workRoute) {
      const route = getWorkRoute(job.workRoute);
      if (!route) {
        ctx.addIssue({
          code: 'custom',
          path: ['workRoute'],
          message: `Unknown work route "${job.workRoute}"`,
        });
      } else {
        if (route.country !== job.country) {
          ctx.addIssue({
            code: 'custom',
            path: ['workRoute'],
            message: `Work route "${route.id}" belongs to ${route.country}, not ${job.country}`,
          });
        }
        if (job.workCategory && !getRouteCategory(route, job.workCategory)) {
          ctx.addIssue({
            code: 'custom',
            path: ['workCategory'],
            message: `Work route "${route.id}" has no category "${job.workCategory}"`,
          });
        }
        // A demo fixture must never appear on a verified route: the route page
        // presents its jobs as real vacancies from official sources.
        if (job.demo) {
          ctx.addIssue({
            code: 'custom',
            path: ['workRoute'],
            message: 'A demo record cannot be attached to a verified work route',
          });
        }
      }
    } else if (job.workCategory) {
      ctx.addIssue({
        code: 'custom',
        path: ['workCategory'],
        message: 'workCategory requires workRoute',
      });
    }
  });

/* -------------------------------------------------------------------------
 * Guides
 * ---------------------------------------------------------------------- */

const guideSchema = z.object({
  status: z.enum(['draft', 'published']).default('draft'),
  title: localizedText,
  description: localizedText,
  order: z.number().int().default(99),
  country: z.string().optional(),
  authority: localizedText.optional(),
  lastCheckedAt: isoDate,
  updatedAt: isoDate,
  sources: z
    .array(
      z.object({
        /* `bilingual` keeps older plain-string records valid while letting a
           source title and note read naturally in both languages. */
        title: bilingual,
        url: z.url().optional(),
        note: bilingual.optional(),
      }),
    )
    .default([]),
});

/**
 * English guide bodies.
 *
 * The Bengali file stays the single owner of a guide's metadata — title,
 * description, order, sources and the checked/updated dates — because those
 * facts must not be duplicated and drift apart. This collection supplies only
 * the translated body, matched to the Bengali guide by the same file id
 * (`04-scam-signs.md` ↔ `04-scam-signs.md`).
 *
 * Keeping the bodies in a separate collection means a missing translation is
 * detectable at build time: `GuideDetail` falls back to the Bengali article and
 * shows the "Bengali only" notice, so a half-translated guide is never presented
 * as an English one.
 */
const guidesEnSchema = z.object({});

export const collections = {
  jobs: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/jobs' }),
    schema: jobSchema,
  }),
  guides: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
    schema: guideSchema,
  }),
  guidesEn: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guides-en' }),
    schema: guidesEnSchema,
  }),
};

export type JobData = z.infer<typeof jobSchema>;
export type GuideData = z.infer<typeof guideSchema>;
