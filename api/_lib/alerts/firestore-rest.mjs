/**
 * Minimal Firestore REST access for the alertSubscriptions collection,
 * authenticated with a Firebase service account via an OAuth2 JWT bearer
 * exchange signed with Node's built-in crypto — no Admin SDK dependency.
 *
 * The service account JSON lives ONLY in the server environment
 * (`FIREBASE_SERVICE_ACCOUNT_JSON`); it is never sent to browsers and
 * never committed. Browser writes go through the public create-only
 * security rules instead; this module is the server-side reader/writer
 * used by the daily digest sender.
 */
import { createSign, randomUUID } from 'node:crypto';

const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/datastore';

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

export function parseServiceAccount(raw) {
  if (!raw || typeof raw !== 'string') throw new Error('service-account-not-configured');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('service-account-json-invalid');
  }
  const clientEmail = parsed.client_email;
  const privateKey = typeof parsed.private_key === 'string' ? parsed.private_key.replace(/\\n/g, '\n') : '';
  const projectId = parsed.project_id;
  if (!clientEmail || !privateKey || !projectId) throw new Error('service-account-json-incomplete');
  return {
    clientEmail,
    privateKey,
    projectId,
    tokenUri: parsed.token_uri || DEFAULT_TOKEN_URI,
  };
}

/** Exchange a signed service-account JWT for a Firestore access token. */
export async function getAccessToken(serviceAccount, fetchImpl = fetch, nowSec = Math.floor(Date.now() / 1000)) {
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(
    JSON.stringify({
      iss: serviceAccount.clientEmail,
      sub: serviceAccount.clientEmail,
      aud: serviceAccount.tokenUri,
      scope: SCOPE,
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const signature = signer.sign(serviceAccount.privateKey).toString('base64url');
  const assertion = `${header}.${claims}.${signature}`;
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });
  const res = await fetchImpl(serviceAccount.tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!res.ok) throw new Error(`token-exchange-failed:${res.status}`);
  const data = await res.json();
  if (!data?.access_token) throw new Error('token-exchange-failed:no-token');
  return data.access_token;
}

export function firestoreValueToJs(value) {
  if (!value || typeof value !== 'object') return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if (value.arrayValue) return (value.arrayValue.values ?? []).map(firestoreValueToJs);
  if (value.mapValue) return firestoreFieldsToObject(value.mapValue.fields ?? {});
  return undefined;
}

export function firestoreFieldsToObject(fields) {
  const out = {};
  for (const [key, value] of Object.entries(fields ?? {})) out[key] = firestoreValueToJs(value);
  return out;
}

export function jsToFirestoreValue(value) {
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number' && Number.isInteger(value)) return { integerValue: String(value) };
  if (typeof value === 'number') return { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(jsToFirestoreValue) } };
  if (value && typeof value === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(value)) fields[k] = jsToFirestoreValue(v);
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}

function documentsUrl(projectId) {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/alertSubscriptions`;
}

/** List every subscription document (paged; capped to bound a runaway loop). */
export async function listSubscriptions({ projectId, accessToken, fetchImpl = fetch }) {
  const out = [];
  let pageToken = '';
  for (let page = 0; page < 10; page += 1) {
    const query = new URLSearchParams({ pageSize: '300' });
    if (pageToken) query.set('pageToken', pageToken);
    const res = await fetchImpl(`${documentsUrl(projectId)}?${query}`, {
      headers: { authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) throw new Error(`firestore-list-failed:${res.status}`);
    const data = await res.json();
    for (const doc of data?.documents ?? []) {
      const id = String(doc?.name ?? '').split('/').pop();
      if (id) out.push({ id, ...firestoreFieldsToObject(doc.fields ?? {}) });
    }
    pageToken = data?.nextPageToken ?? '';
    if (!pageToken) break;
  }
  return out;
}

/** Patch selected fields on one subscription (used to record sent job ids). */
export async function patchSubscription({ projectId, accessToken, id, fields, fetchImpl = fetch }) {
  const keys = Object.keys(fields);
  const mask = keys.map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const firestoreFields = {};
  for (const [k, v] of Object.entries(fields)) firestoreFields[k] = jsToFirestoreValue(v);
  const res = await fetchImpl(`${documentsUrl(projectId)}/${encodeURIComponent(id)}?${mask}`, {
    method: 'PATCH',
    headers: {
      authorization: `Bearer ${accessToken}`,
      'content-type': 'application/json',
      'x-goog-request-params': randomUUID(),
    },
    body: JSON.stringify({ fields: firestoreFields }),
  });
  if (!res.ok) throw new Error(`firestore-patch-failed:${res.status}`);
  return res.json();
}
