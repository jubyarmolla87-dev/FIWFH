/**
 * Header authentication state.
 *
 * Firebase Auth is authoritative: a cached UID is only a hint and never changes
 * the label. One shared listener per page updates the desktop and mobile entries
 * on sign-in/sign-out, and is removed on pagehide to avoid duplicate listeners.
 */
import { currentUserWithTimeout, pageStrings, subscribeAuth } from '../lib/account-session.ts';
import type { AuthProfile } from '../lib/auth-client.ts';

const strings = pageStrings();
const links = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('[data-auth-profile]'),
);
if (links.length) {
  const labels = Array.from(document.querySelectorAll<HTMLElement>('[data-auth-profile-label]'));
  const avatarSlots = Array.from(document.querySelectorAll<HTMLElement>('[data-auth-avatar-slot]'));

  const render = (user: AuthProfile | null) => {
    const signedIn = Boolean(user);
    for (const link of links) {
      link.dataset.state = signedIn ? 'signed-in' : 'signed-out';
      link.setAttribute('aria-label', signedIn
        ? (strings['header-signed-in'] ?? 'My Profile')
        : (strings['sign-in-link'] ?? 'Sign in'));
    }
    for (const label of labels) {
      label.textContent = signedIn
        ? (strings['header-signed-in'] ?? 'My Profile')
        : (strings['sign-in-link'] ?? 'Sign in');
    }
    for (const slot of avatarSlots) {
      const src = user?.photoURL ?? '';
      const existing = slot.querySelector<HTMLImageElement>('img');
      // Only Google-hosted https avatars are ever placed in an img element,
      // so a signed-out visitor cannot produce a src-less/broken image.
      if (signedIn && /^https:\/\/(googleusercontent\.com|ggpht\.com)/.test(src)) {
        const img = existing ?? document.createElement('img');
        img.className = 'header-profile-avatar';
        img.alt = '';
        img.width = 22;
        img.height = 22;
        img.src = src;
        if (!existing) slot.appendChild(img);
      } else if (existing) {
        existing.remove();
      }
    }
  };

  // subscribeAuth immediately delivers the last known user (null while
  // Firebase restores a session). The bounded wait below is only a fallback:
  // its transient null must never overwrite a successful redirect result.
  void currentUserWithTimeout().then((user) => {
    if (user) render(user);
  });

  const stop = subscribeAuth(render);
  window.addEventListener('pagehide', () => stop(), { once: true });
}
