import { chromium } from 'playwright';

const browser = await chromium.launch();
for (const width of [1440, 1280, 1100, 1024, 768, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto('http://localhost:4321/', { waitUntil: 'domcontentloaded' });
  const data = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const w = (el) => (el ? Math.round(el.getBoundingClientRect().width) : null);
    const r = (el) => (el ? Math.round(el.getBoundingClientRect().right) : null);
    return {
      container: w(q('.header-inner')),
      brand: w(q('.brand')),
      nav: w(q('.nav-desktop')),
      navRight: r(q('.nav-desktop')),
      actions: w(q('.header-actions')),
      actionsLeft: Math.round(q('.header-actions').getBoundingClientRect().left),
      profile: w(q('.header-profile')),
      lang: w(q('.lang-menu-btn')),
      langRight: r(q('.lang-menu-btn')),
      docWidth: document.documentElement.scrollWidth,
      bodyOverflow: document.documentElement.scrollWidth > innerWidth,
      linkCount: document.querySelectorAll('.nav-desktop > a').length,
    };
  });
  console.log(width, JSON.stringify(data));
  await page.close();
}
await browser.close();
