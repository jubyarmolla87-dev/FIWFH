import type { BilingualText, EvidenceSet } from './evidence.ts';
import { deriveClaimSet } from './evidence.ts';
import { REVIEW_POLICIES } from './review-policies.ts';
import type { Scope } from './subsectors.ts';

export interface SectorAssociation {
  sectorId: string;
  subsectorId?: string;
  /** Exactly one primary association; secondary associations need their own evidence. */
  role: 'primary' | 'secondary';
  scope?: Scope;
  evidence: EvidenceSet;
}

export interface RelatedOccupation {
  id: string;
  type: 'adjacent' | 'progression' | 'entry-level';
  scope?: Scope;
  evidence: EvidenceSet;
}

export interface Occupation {
  id: string;
  name: BilingualText;
  aliases: string[];
  localTitles?: { countryId: string; titles: string[]; evidence: EvidenceSet }[];
  sectorAssociations: SectorAssociation[];
  related: RelatedOccupation[];
  /** Global identity evidence — deliberately separate from country-level facts. */
  identity: EvidenceSet;
  overview?: { value: BilingualText; evidence: EvidenceSet };
  schemaVersion: 1;
}

/**
 * Global registry. Starts empty so no unsupported occupation page can be
 * generated. Entries are added only after identity evidence is opened and
 * reviewed. No route category is ever treated as identity evidence.
 */
export const OCCUPATIONS: Occupation[] = [
  {
    id: 'baker',
    name: { bn: 'বেকার', en: 'Baker' },
    aliases: ['baker', 'bäcker', 'বেকার', '7512'],
    sectorAssociations: [
      {
        sectorId: 'hotel-restaurant',
        role: 'primary',
        evidence: {
          refs: [
            {
              id: 'isco-statcan-7512',
              quote: '7512 Bakers, pastry-cooks and confectionery makers',
              url: 'https://www.statcan.gc.ca/en/subjects/standard/noc/2011/isco2008-noc2011',
              type: 'government',
              accessedAt: '2026-11-19',
              quality: 'primary',
              covers: 'Baker is an internationally classified food-processing occupation (ISCO-08 7512).',
            },
          ],
        },
      },
    ],
    related: [],
    identity: {
      refs: [
        {
          id: 'isco-statfi-7512',
          quote: 'Bakers, pastry-cooks and confectionery makers. Validity start date: 01/01/2010',
          url: 'https://stat.fi/en/luokitukset/ammatti/ammatti_1_20100101/code/7512',
          type: 'government',
          accessedAt: '2026-11-19',
          quality: 'primary',
          covers: 'Global occupation identity: Baker, ISCO-08 unit group 7512.',
        },
        {
          id: 'isco-statcan-identity',
          quote: '7512 Bakers, pastry-cooks and confectionery makers',
          url: 'https://www.statcan.gc.ca/en/subjects/standard/noc/2011/isco2008-noc2011',
          type: 'government',
          accessedAt: '2026-11-19',
          quality: 'primary',
          covers: 'Corroboration of the global occupation identity from a second government statistics authority.',
        },
      ],
    },
    schemaVersion: 1,
  },
];

export const OCCUPATION_IDS = new Set(OCCUPATIONS.map((o) => o.id));

export function getOccupation(id: string): Occupation | undefined {
  return OCCUPATIONS.find((o) => o.id === id);
}

/** Only occupations with verified/corroborated identity may generate a page. */
export function publishableOccupations(today: string): Occupation[] {
  return OCCUPATIONS.filter((o) => {
    const status = deriveClaimSet(o.identity, REVIEW_POLICIES['occupation-identity'], today);
    return status === 'verified' || status === 'corroborated';
  });
}
