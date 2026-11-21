/**
 * Header authentication state.
 *
 * Firebase Auth is authoritative: a cached UID is only a hint and never changes
 * the label. One shared listener per page updates the desktop and mobile entries
 * on sign-in/sign-out, and is removed on pagehide to avoid duplicate listeners.
 */
import { currentUserWithTimeout, pageStrings, watchAccount } from '../lib/account-session.ts';
import type { AuthProfile } from '../lib/auth-client.ts';

const strings = pageStrings();
const links = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('[data-auth-profile]'),
);
if (links.length) {
  const labels = Array.from(document.querySelectorAll<HTMLElement>('[data-auth-profile-label]'));
  const avatars = Array.from(document.querySelectorAll<HTMLImageElement>('[data-auth-profile-avatar]'));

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
    for (const img of avatars) {
      const src = user?.photoURL ?? '';
      // Only Google-hosted https avatars are ever placed in an img element.
      if (signedIn && /^https:\/\/(googleusercontent\.com|ggpht\.com)/.test(src)) {
        img.src = src;
        img.hidden = false;
      } else {
        img.removeAttribute('src');
        img.hidden = true;
      }
    }
  };

  render(null);
  void currentUserWithTimeout().then(render);

  const stop = watchAccount(render);
  window.addEventListener('pagehide', () => stop(), { once: true });
}
