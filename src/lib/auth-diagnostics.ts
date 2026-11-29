/**
 * Safe, non-sensitive authentication diagnostics.
 *
 * Firebase error codes are identifiers, not secrets. Only codes that pass the
 * structural `auth/<slug>` validation below are ever shown to a visitor or
 * written to a diagnostic attribute. Messages, tokens, authorization codes,
 * UIDs and emails are never touched here.
 */

/** Common Firebase codes documented for reference; validation is structural
 * (see `safeAuthCode`), not limited to this list. */
export const ALLOWED_AUTH_CODES = [
  'auth/unauthorized-domain',
  'auth/operation-not-allowed',
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/redirect-cancelled-by-user',
  'auth/user-cancelled',
  'auth/network-request-failed',
  'auth/too-many-requests',
  'auth/internal-error',
  'auth/invalid-api-key',
  'auth/web-storage-unsupported',
  'auth/account-exists-with-different-credential',
  'auth/credential-already-in-use',
  // FIWFH-generated safe code: a redirect returned without an auth result.
  'redirect-result-null',
] as const;

export type AuthStage = 'sign-in-init' | 'popup' | 'redirect-init' | 'redirect-result' | 'timeout';
export type AuthMethod = 'popup' | 'redirect';
export type RedirectResultState = 'not-run' | 'null' | 'success' | 'failed';

export interface AuthDiagnostic {
  /** Allow-listed raw Firebase code, or `auth/unknown`. */
  code: string;
  stage: AuthStage;
  method: AuthMethod;
  redirectResult: RedirectResultState;
}

/** Short codes used as i18n keys for the bilingual message. */
export const SHORT_CODES: Record<string, string> = {
  'auth/unauthorized-domain': 'unauthorized-domain',
  'auth/operation-not-allowed': 'operation-not-allowed',
  'auth/popup-blocked': 'popup-blocked',
  'auth/popup-closed-by-user': 'popup-closed',
  'auth/cancelled-popup-request': 'popup-closed',
  'auth/redirect-cancelled-by-user': 'popup-closed',
  'auth/user-cancelled': 'popup-closed',
  'auth/network-request-failed': 'network',
  'auth/too-many-requests': 'too-many-requests',
  'redirect-result-null': 'redirect-result-null',
};

/**
 * Return only a structurally allow-listed Firebase code: `auth/<slug>` with a
 * bounded length. Any such code is a stable identifier, never a credential.
 * Everything else (messages, emails, tokens, arbitrary strings) is rejected.
 */
export function safeAuthCode(error: unknown): string {
  const raw = (error as { code?: unknown } | null)?.code;
  if (typeof raw !== 'string') return 'auth/unknown';
  // FIWFH-generated safe codes (no Firebase `auth/` prefix).
  if (raw === 'redirect-result-null') return raw;
  return /^auth\/[a-z][a-z0-9._-]{0,120}$/.test(raw) ? raw : 'auth/unknown';
}

const SHORT_CODE_KEYS = new Set([
  'popup-blocked', 'popup-closed', 'unauthorized-domain', 'operation-not-allowed',
  'network', 'too-many-requests', 'redirect-failed', 'redirect-result-null', 'unknown',
]);

/** Map either a raw Firebase code or an AuthError short code to an i18n key. */
export function shortAuthCode(error: unknown): string {
  const raw = (error as { code?: unknown } | null)?.code;
  if (typeof raw !== 'string') return 'unknown';
  if (SHORT_CODE_KEYS.has(raw)) return raw;
  return SHORT_CODES[raw] ?? 'unknown';
}

export function formatDiagnostic(d: AuthDiagnostic): string {
  return `${d.code} · ${d.stage} · ${d.method} · redirect:${d.redirectResult}`;
}
