import type { BilingualText, EvidenceSet } from './evidence.ts';

/** A global classification term; never duplicated per country. */
export interface Scope {
  countries?: string[]; // empty = universal
}

export interface Subsector {
  id: string;
  sectorId: string;
  name: BilingualText;
  aliases: string[];
  scope?: Scope;
  evidence?: EvidenceSet;
  schemaVersion: 1;
}

/**
 * Evidence-gated registry. It starts empty: no subsector is published until a
 * human has opened a source and recorded it. Adding an entry here requires no
 * change to existing job, country or route records.
 */
export const SUBSECTORS: Subsector[] = [];

export const SUBSECTOR_IDS = new Set(SUBSECTORS.map((s) => s.id));

export function getSubsector(id: string): Subsector | undefined {
  return SUBSECTORS.find((s) => s.id === id);
}
