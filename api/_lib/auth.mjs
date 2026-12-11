/**
 * Server-side Firebase ID-token verification for the admin API.
 *
 * The token's RS256 signature is checked against Google's published JWKS
 * (`securetoken@system.gserviceaccount.com`) with Node's built-in crypto —
 * no Admin SDK and no new dependency. Issuer, audience, expiry and the
 * Google sign-in provider are all pinned, and the email must match the one
 * owner allowlist entry below. This runs on the server for every request;
 * the browser hiding the admin UI is never the enforcement mechanism.
 *
 * The GitHub token used for writes lives only in the server environment
 * (`ADMIN_GITHUB_TOKEN`) and is never present in client code.
 */
import { createPublicKey, createVerify } from 'node:crypto';

/** The only account that may use /admin/. Hard-coded on purpose: there is no
 *  environment switch that could widen access by a typo. */
export const ADMIN_EMAIL = 'jubyarmolla87@gmail.com';

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const DEFAULT_PROJECT_ID = 'fiwfh-e4486';
const CLOCK_SKEW_SEC = 300;

let jwksCache = { keys: [], fetchedAt: 0 };

async function fetchJwks(fetchImpl, force = false) {
  const fresh = Date.now() - jwksCache.fetchedAt < 60 * 60 * 1000 && jwksCache.keys.length > 0;
  if (fresh && !force) return jwksCache.keys;
  const res = await fetchImpl(JWKS_URL, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`JWKS fetch failed (${res.status})`);
  const body = await res.json();
  jwksCache = { keys: Array.isArray(body.keys) ? body.keys : [], fetchedAt: Date.now() };
  return jwksCache.keys;
}

function decodeJson(part) {
  return JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
}

/**
 * Verify a Firebase ID token. Resolves with the claims on success and throws
 * an Error with a stable, non-sensitive message otherwise.
 *
 * Options (all injectable for tests): fetchImpl, projectId, nowSec.
 */
export async function verifyFirebaseIdToken(token, options = {}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const projectId = options.projectId || DEFAULT_PROJECT_ID;
  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);

  if (typeof token !== 'string' || token.trim() === '') throw new Error('missing-token');
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('malformed-token');
  const [headerB64, payloadB64, signatureB64] = parts;

  let header;
  let claims;
  try {
    header = decodeJson(headerB64);
    claims = decodeJson(payloadB64);
  } catch {
    throw new Error('malformed-token');
  }
  if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || header.kid === '') {
    throw new Error('bad-header');
  }

  let keys = await fetchJwks(fetchImpl);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchJwks(fetchImpl, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error('unknown-key');

  let signatureOk = false;
  try {
    const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
    const verifier = createVerify('RSA-SHA256');
    verifier.update(`${headerB64}.${payloadB64}`);
    signatureOk = verifier.verify(publicKey, Buffer.from(signatureB64, 'base64url'));
  } catch {
    signatureOk = false;
  }
  if (!signatureOk) throw new Error('bad-signature');

  if (claims.iss !== `https://securetoken.google.com/${projectId}`) throw new Error('bad-issuer');
  if (claims.aud !== projectId) throw new Error('bad-audience');
  if (typeof claims.exp !== 'number' || claims.exp <= nowSec - CLOCK_SKEW_SEC) throw new Error('expired');
  if (typeof claims.iat !== 'number' || claims.iat > nowSec + CLOCK_SKEW_SEC) throw new Error('not-yet-valid');
  if (typeof claims.sub !== 'string' || claims.sub === '') throw new Error('bad-subject');
  if (typeof claims.email !== 'string' || claims.email.trim() === '') throw new Error('bad-email');
  if (claims.email_verified !== true) throw new Error('email-not-verified');
  const provider = claims.firebase?.sign_in_provider;
  if (provider !== undefined && provider !== 'google.com') throw new Error('bad-provider');

  return claims;
}

/** True only for the single owner account (case-insensitive email match). */
export function isAdminEmail(email) {
  return typeof email === 'string' && email.trim().toLowerCase() === ADMIN_EMAIL;
}

/** Test seam: clear the JWKS cache between cases. */
export function _resetJwksCacheForTests() {
  jwksCache = { keys: [], fetchedAt: 0 };
}
