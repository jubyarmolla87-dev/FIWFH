# FIWFH — Dependency Triage (December 2026)

**Date:** 2026-12-01
**Audited HEAD:** `0510f0e`; the guard test for this document landed in `512f78a` (application code unchanged since `68cc6f1`)
**Scope:** the 24 dependency nodes `npm audit` reported on 2026-12-01, the installed
tree (`package-lock.json`), and every JavaScript file in `dist/`
**Method:** read-only. `npm audit --json`, `package-lock.json` path resolution, a
text scan of all 12 built JS chunks, and a source-usage check per package.
**Decision:** **no upgrade applied, no `package.json`/`package-lock.json` change.**
Every remediation phase below needs explicit owner approval.

> This document classifies exposure. It is not a vulnerability assessment, not a
> penetration test, and not a claim that the site is "secure" or "unaffected".
> A package marked "not shipped" is absent from the browser bundle **today**; an
> advisory stays open until the package is upgraded or the advisory is withdrawn.

---

## 0. Read this first: "24" counts packages, not advisories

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

## 5. Proposed remediation plan (NOT applied, owner approval required)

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

No upgrade was applied. `package.json` and `package-lock.json` are unchanged.
This document does not claim the site is free of vulnerabilities, that the
advisories are harmless, or that dependency risk is "accepted" by the owner —
that decision is still open (§5, §6).
