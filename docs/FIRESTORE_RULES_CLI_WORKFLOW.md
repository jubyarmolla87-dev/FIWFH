# Firestore Rules — official Firebase CLI workflow

**Status: PUBLISHED (2026-11-21).** These Firestore Rules were compiled and
released to project `fiwfh-e4486` through the official Firebase CLI. Only the
`(default)` database's security rules were deployed; no hosting, functions,
storage, indexes, data or Vercel setting was changed.

## 1. Exact target

| Item | Value |
|---|---|
| Firebase project | `fiwfh-e4486` (only project in `.firebaserc`) |
| Database | `(default)` |
| Rules file | `firestore.rules` (repository root) |
| CLI | `firebase-tools` **15.37.0**, pinned devDependency |
| Deploy target | `firestore:rules` only — no hosting, functions, storage, indexes or data |

## 2. Configuration added

- `.firebaserc` — `"default": "fiwfh-e4486"` and no other project alias.
- `firebase.json` — only `{ "firestore": { "rules": "firestore.rules" } }`.
  No hosting/functions/storage/database/emulators sections exist.
- `.gitignore` — ignores `.firebase/` and Firebase debug logs.
- `package.json` scripts:
  - `firebase:login` → `firebase login`
  - `firestore:rules:validate` → `firebase deploy --only firestore:rules --dry-run --project fiwfh-e4486`
  - `firestore:rules:publish` → `firebase deploy --only firestore:rules --project fiwfh-e4486`

## 3. Current validation result (2026-11-21) — PASS

The owner completed the device login (`npm run firebase:login`, then with the
authorization code), authenticating as `jubyarmolla87@gmail.com`. Then:

```
npm run firestore:rules:validate
```

Official Firebase CLI output:

```
=== Deploying to 'fiwfh-e4486'...
i  deploying firestore
+  firestore: required API firestore.googleapis.com is enabled
i  cloud.firestore: checking firestore.rules for compilation errors...
+  cloud.firestore: rules file firestore.rules compiled successfully
+  Dry run complete!
```

**Official compilation: PASS.** Target project `fiwfh-e4486`; rules file
`firestore.rules`. `--dry-run` means nothing was published — no rules, no data,
no config change. The local static analyzer (`tests/firestore-rules.test.mjs`)
and the full QA suite also pass.

## 4. Exact owner commands (later, in order)

```powershell
# 1. Authenticate (interactive browser/device flow)
npm run firebase:login

# 2. Compile + validate without publishing (dry run)
npm run firestore:rules:validate

# 3. ONLY after explicit approval and a successful dry run:
npm run firestore:rules:publish
```

The publish script expands to exactly:

```
firebase deploy --only firestore:rules --project fiwfh-e4486
```

`--only firestore:rules` makes it impossible for this command to touch hosting,
functions, storage, indexes or document data. `--project` pins the project even
if another alias is ever added.

To use a CI token instead of interactive login, the owner can set
`FIREBASE_TOKEN` for the session; no token is stored in this repository.

## 5. Emulator option (optional, not available here)

The Firestore emulator compiles rules locally via
`firebase emulators:exec --only firestore --project fiwfh-e4486 "echo ok"`.
It requires a Java runtime, which is **not installed** in this environment
(`java` not found). No JRE was installed. The dry-run command above is the
supported official validation path here once authentication exists.

## 5b. Publication (owner-approved, 2026-11-21)

Command run: `npm run firestore:rules:publish`

```
=== Deploying to 'fiwfh-e4486'...
i  deploying firestore
i  cloud.firestore: checking firestore.rules for compilation errors...
+  cloud.firestore: rules file firestore.rules compiled successfully
i  firestore: uploading rules firestore.rules...
+  firestore: released rules firestore.rules to cloud.firestore
+  Deploy complete!
```

**Result: PUBLISHED** to `cloud.firestore` for project `fiwfh-e4486`. The
deploy used `--only firestore:rules` and `--project fiwfh-e4486`, so no other
resource was touched. No second deployment has been performed since.

## 6. Safety boundary

- The only real deploy was the owner-approved rules publish above; all other CLI
  runs were `--dry-run`.
- No Firebase Console, Vercel, production Firestore data or environment setting
  was changed. `PUBLIC_FIREBASE_USE_FIRESTORE` remains off in the application.
- Nothing was committed or pushed.
- The rules file's inline "NOT PUBLISHED" header comment was a snapshot written
  before release; a later edit changed that comment only (no rule semantics).
