# FIWFH — External Accounts & API Setup

**Date:** 2026-11-30. Nothing in this file contains credentials.

## Currently configured / verified
| Service | Purpose | Status | Verification |
|---|---|---|---|
| Vercel | Production hosting | ACTIVE | `fiwfh.vercel.app` HTTP 200 (secondary); `fiwfhly.cv` is the primary domain from 2026-12-12 — DNS/env steps pending owner action (see `MASTER_EXECUTION_STATUS.md` Domain change) |
| Firebase project `fiwfh-e4486` | Google Auth + Firestore | ACTIVE | Real Android sign-in verified 2026-11-29 |
| GA4 `G-MH19HFP8FF` | Analytics | IMPLEMENTED | Realtime/event review pending (owner access) |
| Greenhouse public board API | Read-only job discovery dry run | VERIFIED 2026-11-20 | HTTP 200, no credentials needed |

## Not configured — owner action would be required
| Service | Purpose | Needed | Status |
|---|---|---|---|
| Adzuna / Jooble | Additional job providers | API account + key, terms review | NOT REQUESTED (paid/terms unknown) |
| Lever / SmartRecruiters | ATS integrations | Public endpoint verification | PENDING |
| Cloudflare Pages deploy hook | `daily-rebuild.yml` | `CF_PAGES_DEPLOY_HOOK_URL` secret | OPTIONAL (workflow skips if unset) |
| Second authenticated device | Cross-device Firestore test | Owner sign-in on another device | BLOCKED |

## Rules
- Never ask owner to paste passwords, OTPs, tokens or private keys into OpenCode.
- Public web identifiers (Firebase apiKey/appId) are not secrets; service-account keys are forbidden.
- No paid plan or subscription without explicit approval.
- When setup is needed: give official URL, exact steps, what to share vs keep secret, and a verification method; mark task WAITING_FOR_USER and continue independent work.
- Owner can type “Done” in OpenCode to resume after completing setup.
