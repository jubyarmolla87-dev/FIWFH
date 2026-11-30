# FIWFH — Automation System Status

**Date:** 2026-11-30

## Existing files (untracked, untouched except test fixture)
- `.github/workflows/collect-jobs.yml` — scheduled **dry run only**, reports to GitHub Step Summary; no writes, commits, pushes or deploys
- `.github/workflows/daily-rebuild.yml` — triggers Cloudflare Pages deploy hook if configured; no job discovery or verification
- `scripts/collect-jobs.mjs` — dry run default; `--write` stages only; `--emit` writes gitignored `.cache/collection/` report
- `scripts/inventory-job-sources.mjs` — read-only source inventory
- `src/data/job-sources.ts` — human-curated source registry (Greenhouse verified 2026-11-20)
- `src/lib/collectors/*`, `src/lib/collect/*` — collector, normalization, dedupe, lifecycle, publication gate, report
- `tests/job-collection.test.mjs` — 9 tests; **fixture fixed 2026-11-30** (no hardcoded 68)

## Verified behavior
- `npm run jobs:inventory`: 82 files, 68 real published, 14 demos — read-only, no modification
- `npm run collect:jobs`: real Greenhouse API reached (HTTP 200), 571 listings collected, 15 duplicates, 0 applied — dry run safe
- `.cache/` is gitignored; workflow `git status --porcelain` step stays clean

## Final pending fix resolved
The only confirmed defect was the **stale hardcoded `68` fixture** in `tests/job-collection.test.mjs`, which would turn a correct content change into a red test. It now derives counts from the content collection and asserts internal consistency.

## Gates preserved (must remain)
- No public demo jobs
- Human approval required
- Source trust + review required
- Bilingual copy required
- Evidence required for any salary/visa/language/licensing claim
- Duplicate detection and lifecycle states
- No auto-publish

## Activation
**DEFERRED** — no schedule activation, write mode, paid API, or provider integration without explicit owner approval. External provider access (Adzuna/Jooble/Lever/SmartRecruiters) is not configured and must not be assumed.
