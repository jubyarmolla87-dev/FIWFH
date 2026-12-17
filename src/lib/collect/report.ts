/** Collection report structure and a stable Markdown renderer. */

export interface SourceReport {
  sourceId: string;
  ok: boolean;
  status: number | null;
  jobsCollected: number;
  newJobs: number;
  duplicates: number;
  pendingPublication: number;
  lifecycle: Record<string, number>;
  error?: string;
}

export interface CollectionAction {
  kind: 'new' | 'update' | 'lifecycle' | 'skip';
  jobId: string;
  reason: string;
}

export interface CollectionReport {
  dryRun: boolean;
  startedAt: string;
  finishedAt: string;
  sources: SourceReport[];
  actions: CollectionAction[];
  totals: {
    sources: number;
    succeeded: number;
    failed: number;
    collected: number;
    newJobs: number;
    duplicates: number;
    pendingPublication: number;
    applied: number;
  };
}

export function emptyTotals(): CollectionReport['totals'] {
  return {
    sources: 0,
    succeeded: 0,
    failed: 0,
    collected: 0,
    newJobs: 0,
    duplicates: 0,
    pendingPublication: 0,
    applied: 0,
  };
}

export function renderMarkdown(report: CollectionReport): string {
  const lines: string[] = [
    '# FIWFH job collection report',
    '',
    `- Mode: **${report.dryRun ? 'DRY RUN (no data applied)' : 'write'}**`,
    `- Started: ${report.startedAt}`,
    `- Finished: ${report.finishedAt}`,
    '',
    '## Totals',
    '',
    '| Metric | Count |',
    '|---|---:|',
    `| Sources | ${report.totals.sources} |`,
    `| Succeeded | ${report.totals.succeeded} |`,
    `| Failed | ${report.totals.failed} |`,
    `| Collected listings | ${report.totals.collected} |`,
    `| New listings | ${report.totals.newJobs} |`,
    `| Duplicates | ${report.totals.duplicates} |`,
    `| Pending publication | ${report.totals.pendingPublication} |`,
    `| Applied changes | ${report.totals.applied} |`,
    '',
    '## Sources',
    '',
    '| Source | OK | HTTP | Collected | New | Duplicates | Pending | Error |',
    '|---|---|---:|---:|---:|---:|---:|---|',
  ];
  for (const s of report.sources) {
    lines.push(
      `| ${s.sourceId} | ${s.ok ? 'yes' : 'no'} | ${s.status ?? '—'} | ${s.jobsCollected} | ${s.newJobs} | ${s.duplicates} | ${s.pendingPublication} | ${s.error ? s.error.slice(0, 80).replace(/\|/g, '/') : '—'} |`,
    );
  }
  lines.push('', '## Lifecycle decisions', '');
  for (const s of report.sources) {
    const entries = Object.entries(s.lifecycle);
    lines.push(`- ${s.sourceId}: ${entries.length ? entries.map(([k, v]) => `${k}=${v}`).join(', ') : 'none'}`);
  }
  lines.push('', '## Actions', '');
  if (!report.actions.length) lines.push('- none');
  else for (const a of report.actions) lines.push(`- ${a.kind}: ${a.jobId} — ${a.reason}`);
  lines.push('');
  return lines.join('\n');
}
