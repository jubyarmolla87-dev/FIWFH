/**
 * Visitor email job alerts (no account needed).
 *
 * Subscribing writes one document to the Firestore `alertSubscriptions`
 * collection through the web SDK (loaded dynamically, only on submit, so
 * other pages never pay for it). The public create rule validates the
 * shape; reads are denied to everybody except the server-side digest
 * sender, which uses a service account. Unsubscribing needs the random
 * token stored on the document — it arrives either as the `?unsub=&t=`
 * link in every digest email, or from this browser's local record of its
 * own subscription.
 */

import { pageConfig, pageStrings, subscribeAuth } from '../lib/account-session.ts';
import {
  buildSubscriptionDoc,
  generateUnsubscribeToken,
  isValidAlertEmail,
  normalizeAlertSubscription,
  validateAlertSubscription,
  type AlertLang,
} from '../lib/alert-subscriptions.ts';
import { COUNTRIES } from '../data/countries.ts';
import { SECTORS } from '../data/sectors.ts';

const form = document.querySelector<HTMLFormElement>('[data-alerts-subscribe-form]');
if (form) {
  const strings = pageStrings();
  const status = form.querySelector<HTMLElement>('[data-alert-subscribe-status]');
  const emailInput = form.querySelector<HTMLInputElement>('[data-alert-email]');
  const submitBtn = form.querySelector<HTMLButtonElement>('[data-alert-subscribe-btn]');
  const ownUnsubBtn = form.querySelector<HTMLButtonElement>('[data-alert-unsubscribe-own]');
  const deliveryStatus = document.querySelector<HTMLElement>('[data-alerts-delivery-status]');
  const lang: AlertLang = location.pathname.startsWith('/bn/') ? 'bn' : 'en';
  const storageKey = 'fiwfh_alert_subscription';

  const setStatus = (text: string) => {
    if (status) status.textContent = text;
  };

  const checked = (name: string): string[] =>
    [...form.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((el) => el.value);

  interface StoredSubscription { id: string; token: string; email: string }
  const readStored = (): StoredSubscription | null => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredSubscription;
      return parsed?.id && parsed?.token ? parsed : null;
    } catch {
      return null;
    }
  };
  const refreshOwnButton = () => {
    if (ownUnsubBtn) ownUnsubBtn.hidden = !readStored();
  };
  refreshOwnButton();

  /* Prefill the visitor's own email when already signed in (their choice to
     submit is still required — nothing is subscribed automatically). */
  try {
    subscribeAuth((user) => {
      if (user?.email && emailInput && !emailInput.value) emailInput.value = user.email;
    });
  } catch {
    /* Signed-out visitors simply type their email. */
  }

  /* Honest delivery state from the sender function: the subscription store
     works either way, but digests only flow once the owner has configured
     the free email service (see docs/JOB_ALERTS_SETUP.md). */
  void fetch('/api/alerts-cron?status=1')
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { armed?: boolean } | null) => {
      if (!deliveryStatus) return;
      deliveryStatus.textContent = data?.armed
        ? (strings['alert-delivery-on'] ?? '')
        : (strings['alert-delivery-off'] ?? '');
    })
    .catch(() => {
      if (deliveryStatus) deliveryStatus.textContent = strings['alert-delivery-off'] ?? '';
    });

  async function firestore() {
    const config = pageConfig();
    if (!config) throw new Error('firebase-unconfigured');
    const [{ getApp, getApps, initializeApp }, firestoreSdk] = await Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
    ]);
    if (getApps().length === 0) initializeApp(config);
    return { db: firestoreSdk.getFirestore(getApp()), sdk: firestoreSdk };
  }

  async function unsubscribe(id: string, token: string): Promise<boolean> {
    const { db, sdk } = await firestore();
    await sdk.updateDoc(sdk.doc(db, 'alertSubscriptions', id), {
      active: false,
      token,
      updatedAt: new Date().toISOString(),
    });
    return true;
  }

  /* One-click unsubscribe from a digest email: /alerts/?unsub=ID&t=TOKEN.
     The rules only accept the update when the token matches the stored one. */
  const params = new URLSearchParams(location.search);
  const unsubId = params.get('unsub');
  const unsubToken = params.get('t');
  if (unsubId && unsubToken) {
    void unsubscribe(unsubId, unsubToken)
      .then(() => {
        try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
        refreshOwnButton();
        setStatus(strings['alert-unsubscribed'] ?? '');
      })
      .catch(() => setStatus(strings['alert-unsubscribe-error'] ?? ''));
  }

  ownUnsubBtn?.addEventListener('click', async () => {
    const stored = readStored();
    if (!stored) return;
    ownUnsubBtn.disabled = true;
    try {
      await unsubscribe(stored.id, stored.token);
      try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
      refreshOwnButton();
      setStatus(strings['alert-unsubscribed'] ?? '');
    } catch {
      setStatus(strings['alert-unsubscribe-error'] ?? '');
    } finally {
      ownUnsubBtn.disabled = false;
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = emailInput?.value ?? '';
    if (!isValidAlertEmail(email)) {
      setStatus(strings['alert-invalid-email'] ?? '');
      emailInput?.focus();
      return;
    }
    const input = normalizeAlertSubscription({
      email,
      countries: checked('visitor-country'),
      sectors: checked('visitor-sector'),
      lang,
    });
    const errors = validateAlertSubscription(
      input,
      COUNTRIES.map((c) => c.id),
      SECTORS.map((s) => s.id),
    );
    if (errors.length > 0) {
      setStatus(strings['alert-subscribe-error'] ?? '');
      return;
    }
    if (submitBtn) submitBtn.disabled = true;
    setStatus('');
    try {
      const { db, sdk } = await firestore();
      const doc = buildSubscriptionDoc(input, generateUnsubscribeToken(), new Date().toISOString());
      const ref = await sdk.addDoc(sdk.collection(db, 'alertSubscriptions'), doc);
      try {
        localStorage.setItem(storageKey, JSON.stringify({ id: ref.id, token: doc.token, email: doc.email }));
      } catch { /* same-browser unsubscribe is a convenience, not required */ }
      refreshOwnButton();
      setStatus(strings['alert-subscribed'] ?? '');
    } catch {
      setStatus(strings['alert-subscribe-error'] ?? '');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
