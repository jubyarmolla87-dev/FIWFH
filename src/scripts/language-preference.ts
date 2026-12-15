/**
 * Remember the visitor's interface-language choice.
 *
 * Bengali is the default (Batch 43): the inline head script in MainLayout
 * sends readers with no stored choice to the /bn/ twin of any page, and
 * honours a stored choice on every page. This module records that choice
 * whenever any ENG/BN control is activated — the header switch, the footer
 * switch and the language drawer's site-language links all carry
 * `data-lang-switch="<code>"`. The click is recorded before navigation,
 * so the destination page's redirect check already sees the new choice
 * and never bounces the reader back.
 */

export const LANG_PREFERENCE_KEY = 'fiwfh_lang';

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  const control = target?.closest?.('[data-lang-switch]');
  if (!control) return;
  const code = control.getAttribute('data-lang-switch');
  if (code !== 'en' && code !== 'bn') return;
  try {
    localStorage.setItem(LANG_PREFERENCE_KEY, code);
  } catch {
    /* Private mode / blocked storage: the switch still navigates; the
       choice simply is not remembered. */
  }
});
