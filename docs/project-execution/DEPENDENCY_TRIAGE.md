# FIWFH — Dependency Triage (December 2026)

**Date:** 2026-12-01 (triage) · 2026-12-01 (remediation applied) · 2026-12-02 (post-remediation re-audit) · 2026-12-02 (P5: critical `websocket-driver` advisory cleared) · 2026-12-02 (Batch 22: `tar` high advisory kept deferred as an owner-accepted residual risk)
**Audited HEAD:** `0510f0e`; the guard test for this document landed in `512f78a` (application code unchanged since `68cc6f1`; P5 is the dependency-only commit `0dd40d9`)
**Scope:** the 24 dependency nodes `npm audit` reported on 2026-12-01, the installed
tree (`package-lock.json`), and every JavaScript file in `dist/`
**Method:** read-only for §0–§7. `npm audit --json`, `package-lock.json` path
resolution, a text scan of all built JS chunks, and a source-usage check per package.
**Decision:** owner decision **B-10** approved phases **P0–P4** on 2026-12-01 and
Batch 19 applied them sequentially. **§8 records exactly what changed and the
measured result: 24 → 14 vulnerable packages on 2026-12-01.** A re-audit on
2026-12-02 reports **16** against the **same, unchanged** installed tree, because
two advisory groups were published to the GitHub Advisory Database after the
Batch 19 audit (one critical in `websocket-driver`, one high in `tar`). §8 and §9
record both numbers and why they differ. A new owner-approved phase **P5**
(2026-12-02, `0dd40d9`) then cleared the **critical** advisory only; **§10 records
the 16 → 15 result and why the `tar` high advisory stays deferred.** Sections 0–7
are left as written before the approval, because they are the evidence the
decision was made on — they are the record of *why*, not of *what is installed now*.

> This document classifies exposure. It is not a vulnerability assessment, not a
> penetration test, and not a claim that the site is "secure" or "unaffected".
> A package marked "not shipped" is absent from the browser bundle **today**; an
> advisory stays open until the package is upgraded or the advisory is withdrawn.

---

## 0. Read this first: "24" counts packages, not advisories

> **Status note (added after approval):** this section describes the tree *before*
> Batch 19. The current tree has **16** vulnerable packages: **1 critical**
> (`websocket-driver` 0.7.5, Node-only, via `firebase → @firebase/database →
> faye-websocket`), **1 high** (`tar` 7.5.23, `firebase-tools` CLI chain), and
> **14 moderate** (all `firebase-tools` CLI chain). `astro`, `cross-spawn`,
> `sharp`, `firebase` itself, `@firebase/firestore*`, `@grpc/grpc-js`, `zod`,
> `zod-to-ts` and `esbuild` are clear. The two new items were published on
> 2026-12-01 after the Batch 19 audit; the installed tree did not change. See §8
> for the per-phase record and §9 for the 2026-12-02 re-audit.

`npm audit` reported **24 vulnerable dependency nodes** (`metadata.vulnerabilities.total = 24`),
not 24 individual advisories. One package can carry several advisory entries —
`astro` alone carries three (XSS in `define:vars`, server-island parameter replay,
unescaped attribute names in spread props) and `sharp` carries three CVE groups.

Corrected wording for `SECURITY_AUDIT_2026_12.md`: **24 vulnerable packages across
1,199 dependency nodes** (2 critical / 7 high / 14 moderate / 1 low). That document
is updated in the same batch as this one.

---

## 1. What the site actually ships

The build is static: 321 HTML pages, 12 JavaScript files (0.91 MB total), 3 CSS
files, no server, no SSR, no API route.

| Chunk | Size | Content |
|---|---|---|
| `_astro/index.esm.*.js` | 677.5 KB | Firebase SDK — `firebase/app`, `firebase/auth`, **lazy** `firebase/firestore` (dynamic `import()` only when storage mode is `firestore`) |
| `_astro/account-session.*.js` | 176.2 KB | account/session logic |
| `_astro/AccountPageShell…js` | 64.1 KB | account page shell |
| `_astro/JobsIndex…js` | 6.2 KB | job filters |
| *(8 others)* | ≤ 3.6 KB each | theme, header, welcome modal, guides, profile, search, job actions |

Runtime imports found in `src/`: `firebase/app` and `firebase/auth` (static) and
`firebase/firestore` (dynamic, `src/lib/user-store.ts`). Nothing else third-party
is imported by application code.

Bundle marker scan (every `dist/**/*.js` concatenated and searched):

| Marker | Present? | Interpretation |
|---|---|---|
| `firebase/auth`, `identitytoolkit`, `firestore` | yes | the Firebase browser SDK is shipped |
| `grpc` | yes, **only** as the Firestore setting name `grpcFlowControlWindow` | the `@grpc/grpc-js` **module** is not bundled |
| `cross-spawn`, `firebase-tools`, `archiver`, `opentelemetry`, `sharp`, `minimatch`, `zod`, `esbuild` | no | build/CLI packages never reach the browser |

---

## 2. Classification rules used

| Class | Meaning |
|---|---|
| **RUNTIME** | module code is inside a shipped chunk and executes in the browser |
| **BUILD** | runs during `astro build`, content validation or an asset script on the developer/CI machine; output is static files |
| **DEV/CLI** | runs only when a developer invokes a tool (Firebase CLI, test runner); never part of a build or a page |
| **NODE-ONLY** | present in the dependency tree but deliberately excluded from the browser bundle |

---

## 3. The 24 packages

`npm audit`'s suggested fix is shown verbatim. Where it proposes a **downgrade**,
that is recorded as a rejection reason, not a plan.

### 3.1 Critical (2)

| Package | Installed (vulnerable copy) | Class | In `dist`? | Advisory | `npm audit` fix | Assessment |
|---|---|---|---|---|---|---|
| `astro` | 5.18.2 | BUILD | runtime of generated pages only | XSS in `define:vars`; server-island parameter replay; unescaped attribute names in spread props | `astro@7.4.13` (MAJOR) | The project uses **no** `define:vars`, **no** server islands and `output: 'static'` (`git grep define:vars` → 0). Spread props are authored in-repo, not user input. Real for the package, not reachable through this site's features, but only an upgrade closes it |
| `cross-spawn` | 7.0.6 | BUILD | no | Command injection on Windows when spawning batch files (CWE-78) | available without a major bump | Used by build tooling to spawn local binaries. No untrusted argument reaches it. The cheapest real fix in the list — still not applied here |

### 3.2 High (7)

| Package | Installed (vulnerable copy) | Class | In `dist`? | Advisory | `npm audit` fix | Assessment |
|---|---|---|---|---|---|---|
| `firebase` | 13.3.0 | RUNTIME | yes | inherited from `@grpc/grpc-js` | `firebase@9.14.0` (**downgrade — rejected**) | The browser SDK is shipped, but the vulnerable module is `@grpc/grpc-js`, which is **not** in any chunk. Downgrading two major versions would break the modular v13 API |
| `@firebase/firestore` | 4.20.0 | RUNTIME | yes | via `@grpc/grpc-js` | `firebase@9.14.0` (**downgrade — rejected**) | The browser Firestore build uses WebChannel/fetch, not gRPC. Advisory text targets the Node transport |
| `@firebase/firestore-compat` | 0.4.18 | RUNTIME (tree only) | no direct import | via `@firebase/firestore` | `firebase@9.14.0` (**downgrade — rejected**) | Compat layer is not imported by application code |
| `@grpc/grpc-js` | 1.9.16 | NODE-ONLY | no | unauthorized certificates accepted in `getAuthContext`; error-message leakage | `firebase@9.14.0` (**downgrade — rejected**) | Node transport for Firestore/Admin SDK; not bundled. Root copy 1.9.16 is in range; the CLI tree already has 1.14.7 |
| `sharp` | 0.34.5 | BUILD (asset scripts) | no | libvips / libheif / librsvg CVEs | `sharp@0.35.6` (MAJOR) | Used only by `scripts/*` (`fetch-images`, `encode-hero`, `generate-og`, brand assets). The site uses **no** `astro:assets`, so Astro's image pipeline does not engage sharp during `npm run build` |
| `zod` | 3.25.76 (nested under `astro`) | BUILD | no | memory exhaustion validating oversized constrained collections | `astro@7.4.13` (**MAJOR**) | Validates repo-authored Markdown frontmatter at build time; input is trusted and repo-sized. Root `zod` is 4.6.7 (outside the range) |
| `zod-to-ts` | 1.2.0 (nested under `astro`) | BUILD | no | advisory resolved by the same Astro bump | `astro@7.4.13` (**MAJOR**) | Type generation only |

### 3.3 Moderate (14) — all in the Firebase CLI tree

Every package below is reachable only from `firebase-tools@15.37.0`, which this
repo uses for exactly one npm script: `firestore:rules:publish`. None of them is
shipped, imported by `src/`, or executed by `npm run build`.

| Package | Installed (vulnerable copy) | Advisory |
|---|---|---|
| `firebase-tools` | 15.37.0 | aggregate of its chain; `npm audit` suggests `13.11.2` (**downgrade — rejected**) |
| `@google-cloud/pubsub` | 5.3.1 | dependency chain advisories |
| `@opentelemetry/core` | 1.30.1 (nested under pubsub) | unbounded memory allocation in W3C Baggage propagation |
| `archiver` | 7.0.1 | archive path/DOS advisories |
| `archiver-utils` | 5.0.2 | via `archiver` |
| `exegesis` | 4.3.0 | request-handling advisories |
| `gaxios` | 6.7.1 | HTTP client advisories |
| `gcp-metadata` | 8.1.4 (nested under `google-gax`) | metadata client advisory |
| `glob` | 10.5.0 | AbortSignal cancellation bypass → post-timeout filesystem traversal |
| `google-gax` | 5.0.8 | gRPC/REST client chain |
| `minimatch` | 9.0.9 (nested under `glob`) | ReDoS via globparts amplification |
| `rimraf` | 5.0.10 | filesystem deletion advisories |
| `uuid` | 9.0.1 | missing buffer bounds check in v3/v5/v6 |
| `zip-stream` | 6.0.1 | via `archiver` |

### 3.4 Low (1)

| Package | Installed | Class | In `dist`? | Advisory | Fix |
|---|---|---|---|---|---|
| `esbuild` | 0.27.7 (Astro/Vite dev server) | DEV | no | arbitrary file read when the **dev server** runs on Windows (CWE-22) | `astro@7.4.13` (MAJOR) |

---

## 4. Exposure summary

| Class | Packages | Notes |
|---|---|---|
| RUNTIME, confirmed module in a shipped chunk | 3 (`firebase`, `@firebase/firestore`, `@firebase/firestore-compat`) | the advisory's vulnerable module (`@grpc/grpc-js`) is absent |
| BUILD | 6 (`astro`, `sharp`, `zod`, `zod-to-ts`, `esbuild`*, `cross-spawn`) | *esbuild is dev-server-only |
| DEV/CLI | 14 (`firebase-tools` chain) | one npm script, owner-run |
| NODE-ONLY | 1 (`@grpc/grpc-js`) | deliberately outside the browser bundle |

**No advisory in this list has a confirmed exploitable path in the deployed
static site.** That sentence is a statement about *this* code as built today — it
is not "the site has no vulnerabilities". The two structural conditions that
would change the picture:

1. enabling SSR, server islands or `define:vars` → the `astro` advisories become
   directly relevant;
2. shipping a Node runtime for Firestore → the `@grpc/grpc-js` advisory becomes
   relevant. The browser SDK does not use it.

---

## 5. Proposed remediation plan (approved 2026-12-01 as owner decision B-10 — applied, see §8)

Ordered by benefit-to-risk. Each phase must ship alone and pass the full gate:
`npm test`, `npm run check`, `npm run build` (321 pages), `npm run check:links`,
`npm run qa:a11y`, `npm run qa:budget`, `npm run qa:interaction`, and — after a
deploy — `npm run qa:live`.

| Phase | Change | Clears | Risk | Why this order |
|---|---|---|---|---|
| **P0** | Patch-level bump of `cross-spawn` (the only advisory `npm audit` marks as non-major) | 1 critical | Low — lockfile-only change, build tooling | Highest severity, smallest blast radius |
| **P1** | `sharp` 0.34.5 → 0.35.6 and regenerate the image scripts' output | 1 high (3 CVE groups) | Medium — encoder output can change; compare produced files byte-for-byte and re-run `qa:visual` | Asset pipeline only; no page markup change expected |
| **P2** | `astro` 5.18.2 → a fixed 7.x and `@astrojs/*` to matching majors | 4 (astro, zod, zod-to-ts, esbuild) | **High** — two majors, integration APIs, 321-page output | Largest payoff, largest verification surface. Needs its own batch and a page-diff review |
| **P3** | `firebase` 13.x → the first upstream release that ships a fixed `@grpc/grpc-js` | 4 (firebase, firestore, firestore-compat, grpc-js) | Medium — auth/Firestore API stability | **Do not** take npm's `9.14.0` suggestion; it is a downgrade from the modular v13 API this code imports |
| **P4** | `firebase-tools` 15.x → an upstream release with a fixed chain | 14 moderate | Low — CLI only | **Do not** take npm's `13.11.2` suggestion; it is a downgrade from the installed 15.37.0 |
| — | `npm audit fix --force` | — | — | **Never.** It applies majors and downgrades without review |

Not scheduled at all:

- Adding `overrides` to force transitive versions. That can produce a tree the
  upstream packages never tested and is not a fix, it is a guess.
- Removing `firebase` or `sharp` to make the audit quiet. Both are real features
  (Google sign-in; asset generation).

---

## 6. What would justify an immediate upgrade (owner trigger list)

- An advisory becomes exploitable through a feature we actually ship (e.g. we add
  a page that renders user-supplied text and the Astro XSS applies).
- `npm audit` marks an advisory as exploited in the wild *and* the package is in
  a shipped chunk.
- A security bulletin names `firebase`/`@firebase/*` browser code rather than the
  Node gRPC transport.

Until one of those happens, the decision is: **track, verify, do not churn the
build**. Upgrading two majors of Astro without a dedicated regression batch is a
bigger risk to this site than the advisories currently represent.

## 7. Not claimed

This document does not claim the site is free of vulnerabilities, that the
advisories are harmless, or that dependency risk as a whole has been accepted.
`npm audit` after phase P5 (2026-12-02) reports **15 vulnerable packages**:
**0 critical**, 1 high (`tar`, CLI chain) and 14 moderate (Firebase CLI chain).
The critical `websocket-driver` advisory was cleared in P5; the high `tar`
advisory stays deferred pending a separate breaking-major decision **and, by
owner decision B-10 / `tar` = OPTION A (Batch 22), is recorded as an
owner-accepted residual risk in §11 — accepted for the shipped site, not fixed.**
The CSP still contains `'unsafe-inline'` — see `SECURITY_AUDIT_2026_12.md`.
Nothing here is a security certification.

---

## 8. Applied: owner decision B-10 (Batch 19, 2026-12-01)

The owner approved **P0–P4 sequentially** with one standing rule: never take npm's
suggested **downgrade** (`firebase@9.14.0`, `firebase-tools@13.11.2`), and never
bundle a failed phase into a later one. Every phase was committed and pushed on
its own, after its own gate run. Measured `npm audit` totals:

| Point | Total | Critical | High | Moderate | Low |
|---|---|---|---|---|---|
| Before Batch 19 | 24 | 2 | 7 | 14 | 1 |
| After P0 | 23 | 1 | 7 | 14 | 1 |
| After P1 | 22 | 1 | 6 | 14 | 1 |
| After P2 | 18 | 0 | 4 | 14 | 0 |
| After P3 | **14** | **0** | **0** | **14** | **0** |
| 2026-12-02 re-audit (same tree) | **16** | **1** | **1** | **14** | **0** |

### P0 — `cross-spawn` (cleared 1 critical) · commit `59d7179`

`overrides.cross-spawn = 7.1.2`. The advisory is command injection on Windows when
spawning batch files; 7.1.2 is the first clean release in the `7.x` line, so no
major bump was involved. Blast radius proof: `package.json` gained 3 lines and
`package-lock.json` changed exactly one entry (`version`/`resolved`/`integrity` for
`node_modules/cross-spawn`). The 321-page `dist/` rebuild was **byte-identical** to
the pre-P0 build (548 files, 0 added, 0 removed, 0 changed hashes).

### P1 — `sharp` 0.34.5 → 0.35.6 (cleared 1 high, 3 CVE groups) · commit `f5e6ae6`

Applied as a `devDependencies` bump **plus** `overrides.sharp = 0.35.6`, because
`astro@5` declares `sharp` as an optional dependency with its own copy — without
the override the vulnerable `0.34.5` stayed installed under Astro. Proof the asset
pipeline still produces identical bytes: `npm run og` regenerated
`public/og-default.png` to the **same sha256** (`4f9a1b60…`), and the full 321-page
`dist/` was again byte-identical. `qa:visual` (190 renders) ran clean.

### P2 — `astro` 5.18.2 → 7.4.13 (cleared 1 critical + 1 low + 2 high) · commit `cec7567`

The largest phase, and the only one that touched application code:

- `src/content.config.ts`: `z` now comes from `astro/zod` (Astro 7 no longer
  re-exports it from `astro:content`) and the four deprecated `z.string().url()`
  calls became `z.url()`. No schema semantics changed.
- `astro.config.mjs`: Astro 7 minifies CSS with Lightning CSS, whose default
  browser targets rewrite every breakpoint into the Media Queries Level 4 form
  `@media (width<=560px)`. Safari only understands that from 16.4, Chrome/Edge from
  104 and Firefox from 102 — on anything older **all 35 responsive queries would be
  dropped** and a phone would render the desktop layout. `build.cssTarget` (and
  `css.lightningcss.targets` for the dev transform) are therefore pinned to
  `chrome103 / edge103 / firefox101 / safari16.3`, the last versions without the
  range syntax. Output re-checked: 0 range-form queries, 71 `max-width` occurrences.

Verification of the 321-page output, measured rather than assumed:

| Check | Result |
|---|---|
| Routes | 321 in both builds, 0 added, 0 removed |
| `title`, `canonical`, `hreflang`, `meta robots`, `html lang`, in-page links | **0 differences** on all 321 pages |
| DOM skeleton (scoped-hash and asset names normalised) | **321 / 321 identical** |
| Script tags | same set on all 321 pages; two `type="module"` tags swapped order (both independent) |
| `sitemap-index.xml`, `robots.txt`, `rss.xml` | byte-identical |
| CSS declarations | equivalent after normalising minifier aliases (`transparent`→`#0000`, `flex:0 0 auto`→`none`, `rgba()`→8-digit hex, default `ease`, gradient stop forms) |
| Computed styles in Chromium, 21 routes × 2 viewports (390 / 1280 px) | identical except `background-position` serialisation and 50 `<li>` elements measuring 3.4 px narrower because Astro 7 strips the whitespace text node inside `<li> <a>…</a> </li>` |
| Missing `_astro` asset references | 0 |
| `npm test` / `check` / `build` / `check:links` / `qa:a11y` / `qa:budget` / `qa:visual` / `qa:interaction` / `qa:account` | 235 / 0-0-0 / 321 pages / 321+75,954 / 0 / 7-7 / 190 renders / 80 / 256 — all pass |

`@astrojs/sitemap` stayed at 3.7.4 (no peer requirement on Astro, sitemap output
byte-identical); `@astrojs/check` stayed at 0.9.12. `astro` itself is recorded as an
exact `7.4.13` rather than a caret range, so a future 7.x minor cannot change the
built output silently.

### P3 — `firebase` 13.3.0 → 13.4.0 + scoped `@grpc/grpc-js` override (cleared 4 high) · commit `9937ecb`

**No firebase release ships a fixed `@grpc/grpc-js` yet.** `firebase@13.4.0` — the
newest published version — still depends on `@firebase/firestore@4.20.0`, which
pins `@grpc/grpc-js: ~1.9.0`; the advisory covers `<=1.13.5`. The fix is therefore
a scoped override, which the owner's ground rules allow:

```json
"overrides": { "@firebase/firestore": { "@grpc/grpc-js": "1.13.6" } }
```

`1.13.6` is the first release above the advisory range. Two supporting facts:

- The advisory is a **Node transport** issue (`getAuthContext` certificate
  handling). `@grpc/grpc-js` is not in any shipped chunk: 13 JS chunks, and the
  only `grpc` substring in them is Firestore's browser setting
  `grpcFlowControlWindow`.
- The package itself loads and works: `require('@grpc/grpc-js')` → 1.13.6,
  `new Client(...)` constructs, `loadPackageDefinition`/`Metadata`/`credentials`
  are present, `client.close()` returns.

**Recorded failure, not hidden:** `firebase@13.4.0` did not build on the first
attempt. npm hoisted `@firebase/app@0.16.6` while `firebase@13.4.0` requires
`0.16.7`, and `@firebase/auth@1.13.11` then failed with
`[MISSING_EXPORT] "_setTrustedScriptSrc" is not exported by @firebase/app`.
The fix was one more pin, `overrides["@firebase/app"] = "0.16.7"` (a patch-level
upgrade of the hoisted copy, inside every consumer's declared range). With it the
build is 321 pages and every gate passes. Both overrides are pinned by
`tests/governance-docs.test.mjs`, so a later `npm install` cannot silently undo
them.

### P4 — `firebase-tools` (no change: already the newest release) · no commit needed

`firebase-tools@15.37.0` **is** the latest published version, and npm's only
"fix" is the rejected downgrade to `13.11.2`. The 14 remaining moderate advisories
are its own Cloud SDK chain (`glob`, `minimatch`, `rimraf`, `uuid`, `archiver`,
`gaxios`, `google-gax`, `exegesis`, `@google-cloud/pubsub`, `@opentelemetry/core`,
`gcp-metadata`, `archiver-utils`, `zip-stream`). Every one of them is already the
newest version its parent range allows, so there is nothing to bump without
overriding internals of the CLI this repo uses for `firestore:rules:publish` —
a worse trade than the advisories, which are all dev-machine-only. Status:
**WAITING FOR UPSTREAM**, no override applied, no downgrade taken.

### What is still open

- 14 moderate advisories in the `firebase-tools` chain — upstream, dev-only.
- 1 critical (`websocket-driver` 0.7.5) and 1 high (`tar` 7.5.23) advisory,
  published after this audit — see §9. Both are Node/CLI-only and absent from
  `dist/`; no change was made in Batch 20.
- `@grpc/grpc-js 1.13.6` is outside `@firebase/firestore`'s declared `~1.9.0`
  range. It is a security override, reverted the moment upstream pins a fixed
  version.
- The CSP still contains `'unsafe-inline'` (`SECURITY_AUDIT_2026_12.md` §6).
- No browser on a real old device (Safari 16.3, Chrome 103) was tested. The CSS
  target pin was chosen to keep those browsers working, but that is reasoning
  from the emitted syntax, not a device test.

---

## 9. Re-audit 2026-12-02 (Batch 20): 14 → 16 with **no dependency change**

Batch 20 re-ran `npm audit --json` against the same lockfile Batch 19 shipped
(`package.json` and `package-lock.json` unchanged since `9937ecb`). It reports
**16** vulnerable packages, not 14:

| Severity | Package | Installed | Latest | npm audit range | Path | In `dist/`? |
|---|---|---|---|---|---|---|
| critical | `websocket-driver` | 0.7.5 | 0.8.3 | `<=0.8.0` | `firebase → @firebase/database → faye-websocket` | **no** (0 references) |
| high | `tar` | 7.5.23 | 8.0.5 | `<=8.0.1` | `firebase-tools` (+ `node-gyp` via `re2`) | **no** |

Both were **published on 2026-12-01** and were absent from the Batch 19 audit
result. The publish timestamps and fixed versions were read from the public OSV
records (not from the audit alone):

- `GHSA-v36f-rjg3-3v46` / CVE-2026-140004 — critical, published
  2026-12-01T18:20Z, fixed in `0.8.0`. It is a draft75/76 WebSocket parser bug: a
  crafted client frame corrupts messages or crashes a **server** that uses
  `websocket-driver`. This repo ships no server; the browser SDK uses the native
  `WebSocket` API, and `websocket-driver` is not referenced by any built file.
- `GHSA-25mm-r35j-6hgm` / CVE-2026-140252 — high, published 2026-12-01T19:27Z,
  affected `>= 7.5.22, < 8.0.0`. It wedges only consumers that pipe into `tar`'s
  **sync stream** (`x({ sync: true })` without `file`) and await end/finish; the
  default async and file-based APIs are unaffected. `tar` is a `firebase-tools`
  / `node-gyp` packaging dependency, never part of a page build.

**Why no change was made:** the Batch 20 instruction is to verify, not to bump
("Bump nothing new", "do not invent an override for the rule-publishing CLI").
Both items are in dev/CLI or Node-only trees and neither is in `dist/`, but the
upgrade paths differ and both are now recorded:

- `websocket-driver` — `faye-websocket@0.11.4` declares `>=0.5.1`, so `0.8.x`
  **is** inside its declared range. A future approved phase can clear this with a
  lockfile refresh, no override. Not taken here.
- `tar` — both consumers cap at 7.x (`firebase-tools@15.37.0` declares
  `^7.5.21`, `node-gyp@13.1.0` declares `^7.5.7`), so `8.x` needs a breaking
  major override. `npm audit fix --dry-run` (non-force) leaves the count at 16;
  `npm audit fix --force --dry-run` would add 122 / remove 174 / change 55
  packages and its only offered CLI fix is the rejected `firebase-tools@13.11.2`
  downgrade. Not taken here.

They are recorded as a **known deviation pending a new owner-approved phase**,
not as fixed.

**Update (Batch 21, 2026-12-02):** the owner approved a separate phase **P5** for
the critical advisory only. `websocket-driver` is now **0.8.3**; §10 records the
applied fix, the `websocket-extensions` floor it forced, and the measured
16 → 15 audit. The `tar` high advisory is unchanged and remains deferred exactly
as described in this section.

**Range exception (unchanged):** `@grpc/grpc-js 1.13.6` remains outside
`@firebase/firestore@4.20.0`'s declared `~1.9.0`. It is intentional, scoped to
that one parent, and pinned by `tests/governance-docs.test.mjs`. **Revert trigger:**
when a firebase release (or its `@firebase/firestore`) declares a `@grpc/grpc-js`
range whose minimum is `>= 1.13.6`, drop the override and re-run the full gate;
do not bump it to a newer major on this project's own initiative.

---

## 10. Applied: owner-approved phase P5 — critical `websocket-driver` only (Batch 21, 2026-12-02)

**Commit:** `0dd40d9` — `fix(deps): P5 override websocket-driver 0.8.3 for
GHSA-v36f-rjg3-3v46`. Two files changed: `package.json` (one scoped override) and
`package-lock.json`. No other dependency version moved, and no npm-suggested
downgrade was taken.

### The real path, and why the override is semver-safe

```
firebase@13.4.0
└── @firebase/database@1.1.6
    └── faye-websocket@0.11.4   (declares websocket-driver: ">=0.5.1")
        └── websocket-driver@0.7.5  →  0.8.3  (advisory range <=0.8.0)
            └── websocket-extensions@0.1.4  →  0.3.0  (0.8.3 requires >=0.2.0)
```

`faye-websocket@0.11.4` declares `websocket-driver: ">=0.5.1"`, so **0.8.3 is
inside the parent's own range** — no version constraint is broken. The override
is scoped to that one parent:

```json
"faye-websocket": {
  "websocket-driver": "0.8.3"
}
```

`websocket-driver@0.8.3` raises its own floor to `websocket-extensions >=0.2.0`,
so `websocket-extensions` **must** move from 0.1.4 to 0.3.0. That is a required
consequence of the fix, not a discretionary bump: pinning extensions at 0.1.4
would leave the driver outside its declared dependency range. Exactly those two
lockfile entries changed.

### Before / after audit (same machine, same time window)

| Point | Total | Critical | High | Moderate | Low |
|---|---|---|---|---|---|
| Before P5 (Batch 20 re-audit) | **16** | **1** | 1 | 14 | 0 |
| After P5 (`0dd40d9`) | **15** | **0** | 1 | 14 | 0 |

The two advisory ids in this batch:

- `GHSA-v36f-rjg3-3v46` / CVE-2026-140004 — **critical, CLEARED**. npm audit no
  longer lists `websocket-driver` at all; installed version is 0.8.3.
- `GHSA-25mm-r35j-6hgm` / CVE-2026-140252 — **high, STILL OPEN / DEFERRED**.
  `tar@7.5.23` is unchanged; `firebase-tools@15.37.0` declares `^7.5.21` and
  `node-gyp@13.1.0` declares `^7.5.7`, so the fixed `8.x` needs a breaking-major
  decision of its own. Nothing was changed for it here.

### Build-output proof (no shipped file changed)

A full `dist/` sha256 manifest (549 files, path + hash + size) was taken before
the install, after the install/build, and again after the placeholder-Firebase
build used by `qa:welcome` was replaced by a default rebuild:

- before → after P5: **0 added, 0 removed, 0 changed**
- before → final default rebuild: **0 added, 0 removed, 0 changed**
- text scan of every `.js`/`.css`/`.html`/`.json`/`.xml`/`.txt` in `dist/`:
  **0 files** reference `websocket-driver` (or its class spelling)

This matches the classification: the browser SDK uses the native `WebSocket`
API; `websocket-driver` is only reachable through the Node `faye-websocket` path.
It remains true that "not in `dist/`" is a classification of exposure, not proof
that the advisory is harmless.

### Gates after P5

`npm test` 236/236 · `npm run check` 158 files 0/0/0 · build 321 pages ·
`check:links` 321 HTML / 75,954 links · `qa:a11y` 0 · `qa:budget` 7/7 ·
`qa:visual` 190/0 · `qa:interaction` 80/80 · `qa:account` 256/256 ·
`qa:welcome` 49/49 · `qa:cross` 66 renders + 33 checks, 0 problems ·
`qa:live` 34/34.

### Revert trigger

When `@firebase/database` (or the firebase release that pins it) ships a
`faye-websocket`/`websocket-driver` tree whose resolved driver is already
`>= 0.8.3`, delete the `faye-websocket` override and re-run the full gate. Do not
raise it to a newer major, and do not extend it to unrelated consumers on this
project's own initiative.

**Still open and still not claimed:** the `tar` high advisory, the 14 moderate
`firebase-tools` chain advisories (upstream), and the CSP `'unsafe-inline'`
limitation. This section is not a security certification.

---

## 11. Owner decision: `tar` stays DEFERRED as an accepted residual risk (Batch 22, 2026-12-02)

**Decision: B-10 / `tar` = OPTION A — keep `GHSA-25mm-r35j-6hgm` deferred; no
breaking-major override.** This batch changed **no dependency and no lockfile
entry**. It is the written record that the remaining high advisory is a deliberate,
owner-accepted residual risk, not an oversight and not a fix.

### What is installed, exactly

| Item | Value |
|---|---|
| Advisory | `GHSA-25mm-r35j-6hgm` (high) |
| Package | `tar@7.5.23` — **unchanged by this batch** |
| Path | `firebase-tools@15.37.0 → … → tar` and the `node-gyp@13.1.0` chain |
| Fixed range | `>=8.0.2` (advisory range is `<=8.0.1`) |
| Why no fix here | `firebase-tools@15.37.0` declares `tar: "^7.5.21"`; `node-gyp@13.1.0` declares `tar: "^7.5.7"`. Both cap at 7.x, so 8.x requires forcing a **breaking major** past two parents. |
| Shipped exposure | **None** — `tar` is a Node/CLI dependency and no file in `dist/` references it |

Forcing `tar@8` through an override would put both parents outside their declared
dependency ranges and cannot be validated by this project's gates; that is why
**Option A was chosen over a forced override**. Taking npm's suggested
`firebase-tools@13.11.2` downgrade remains rejected for the reasons in §6.

### Final audit truth (unchanged by Batch 22)

`npm audit` = **15 vulnerable packages — 0 critical, 1 high, 14 moderate, 0 low**.

- **0 critical** — `GHSA-v36f-rjg3-3v46` (`websocket-driver`) was cleared by P5.
- **1 high** — `GHSA-25mm-r35j-6hgm` (`tar@7.5.23`), **deferred by owner decision
  and accepted as residual risk**. Not fixed, not hidden.
- **14 moderate** — the `firebase-tools` Cloud SDK chain, each already at the
  newest version its parent range allows → **WAITING FOR UPSTREAM**.

This is a classification of exposure and an accepted-risk record, **not** a
security certification, and **not** a claim that the advisory is harmless. The CSP
still allows `'unsafe-inline'`.

### Revert / upgrade trigger

When a `firebase-tools` release (or the `node-gyp` that ships with it) declares a
`tar` range whose minimum is `>= 8.0.2`, bump normally and re-run the full gate.
Do **not** force a major override on this project's own initiative, and do not
extend any override to unrelated consumers.
