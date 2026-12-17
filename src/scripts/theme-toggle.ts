/** One global theme controller for every page. No per-page scripts or listeners. */

export type Theme = 'light' | 'dark';
const THEME_KEY = 'fiwfh_theme';

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme, persist = true): void {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* Private mode: the choice applies for this page view only. */
    }
  }
  for (const icon of document.querySelectorAll<HTMLElement>('[data-theme-icon]')) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  for (const control of document.querySelectorAll<HTMLElement>('[data-theme-option]')) {
    const active = control.dataset.themeOption === theme;
    control.setAttribute('aria-pressed', String(active));
    control.classList.toggle('is-active', active);
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#0b1522' : '#0B1B33';
}

// Initial sync must not write a preference: a new visitor stays on the default
// light theme with no stored choice until they explicitly pick one.
applyTheme(currentTheme(), false);
document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest('[data-theme-toggle]')) { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'); return; }
  const control = target.closest<HTMLElement>('[data-theme-option]');
  if (!control) return;
  applyTheme(control.dataset.themeOption === 'dark' ? 'dark' : 'light');
});
