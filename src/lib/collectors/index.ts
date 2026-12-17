import type { JobSource } from '../../data/job-sources.ts';
import { createGreenhouseCollector } from './greenhouse.ts';
import type { Collector } from './types.ts';

export function getCollector(source: JobSource): Collector | undefined {
  switch (source.sourceType) {
    case 'greenhouse':
      return createGreenhouseCollector(source);
    default:
      return undefined;
  }
}

export function unsupportedReason(source: JobSource): string {
  switch (source.sourceType) {
    case 'lever':
    case 'ashby':
      return `${source.sourceType} adapter not implemented: endpoint format not yet verified`;
    case 'employer-careers':
      return 'permitted employer-page adapter requires a reviewed robots/terms assessment';
    case 'rss':
      return 'RSS adapter not implemented: no verified feed endpoint in the registry';
    default:
      return 'no adapter for this source type';
  }
}

export { createGreenhouseCollector };
export type { CollectResult, Collector, FetchLike, RawJob } from './types.ts';
