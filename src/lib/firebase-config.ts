/**
 * Firebase web configuration, resolved once at build time.
 *
 * Astro builds a static site, so every `PUBLIC_` variable is baked into the HTML
 * when the site is built. That is exactly what the Firebase web SDK expects: a
 * public project configuration (api key, auth domain, project id, app id) that
 * identifies the project and is safe to ship to the browser. None of these
 * values authorises anything on its own — Google's OAuth flow and Firebase
 * Security Rules do that.
 *
 * The *service account* key and the Admin SDK credentials are different things
 * entirely and must never appear here. This site has no server, so it never
 * needs them.
 *
 * When the variables are missing the site does not pretend: `FIREBASE_CONFIG`
 * is `null`, the profile page renders an honest "not configured" notice and the
 * Firebase SDK is never downloaded. See `docs/AUTH_SETUP.md`.
 */

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId?: string;
  storageBucket?: string;
}

/* `import.meta.env` only contains `PUBLIC_`-prefixed keys on the client, and
   Astro replaces it with a literal object at build time. Reading through a
   Record keeps the lookup explicit and avoids a hard dependency on the generated
   `ImportMetaEnv` declaration for keys that may not exist. The `?? {}` is what
   lets the module be imported by the unit tests, where there is no Vite env. */
const env = (import.meta.env as unknown as Record<string, string | undefined> | undefined) ?? {};

const read = (name: string): string => (env[name] ?? '').trim();

/* Firebase's redirect handler must be served on the same site origin to avoid
   cross-domain storage partitioning. The build-time value below derives its
   host from the public site URL, and `createAuthController` re-derives it from
   the visitor's actual host at runtime, so sign-in works on both the primary
   domain (fiwfhly.cv) and the secondary fiwfh.vercel.app origin. The Firebase
   project remains the upstream behind Vercel's /__/auth rewrites. */
const siteUrl = read('PUBLIC_SITE_URL') || 'https://fiwfhly.cv';
const siteAuthDomain = new URL(siteUrl).hostname;

const config: FirebaseWebConfig = {
  apiKey: read('PUBLIC_FIREBASE_API_KEY'),
  authDomain: siteAuthDomain,
  projectId: read('PUBLIC_FIREBASE_PROJECT_ID'),
  appId: read('PUBLIC_FIREBASE_APP_ID'),
  messagingSenderId: read('PUBLIC_FIREBASE_MESSAGING_SENDER_ID') || undefined,
  storageBucket: read('PUBLIC_FIREBASE_STORAGE_BUCKET') || undefined,
};

/** Firebase web identifiers required before the SDK can be loaded. The auth
 * domain is the site's host, not a Firebase environment variable. */
const REQUIRED = ['apiKey', 'projectId', 'appId'] as const;

/** Names (not values) of the variables still missing, for the honest notice. */
export const MISSING_FIREBASE_KEYS: string[] = REQUIRED.filter((key) => !config[key]).map(
  (key) => `PUBLIC_FIREBASE_${key.replace(/[A-Z]/g, (c) => `_${c}`).toUpperCase()}`,
);

export const FIREBASE_CONFIGURED = MISSING_FIREBASE_KEYS.length === 0;

/**
 * Cross-device persistence decision (Batch 42, 2026-12-15): when a Firebase
 * project is configured, signed-in user records live in Firestore so saved
 * jobs, alert preferences and career inputs follow the user across devices.
 * `PUBLIC_FIREBASE_USE_FIRESTORE=false` remains an emergency kill-switch
 * back to browser-local storage; every other value (including unset) means
 * "on when configured". Unconfigured builds stay local exactly as before.
 */
export function resolveUseFirestore(flagValue: string, configured: boolean): boolean {
  if (flagValue.trim().toLowerCase() === 'false') return false;
  return configured;
}

export const USE_FIRESTORE = resolveUseFirestore(read('PUBLIC_FIREBASE_USE_FIRESTORE'), FIREBASE_CONFIGURED);

export const FIREBASE_CONFIG: FirebaseWebConfig | null = FIREBASE_CONFIGURED ? config : null;
