const { chromium } = require('playwright');
const [, , lang = 'fr', outDir = 'raw'] = process.argv;
const FONT = `
@font-face{font-family:Nunito;font-weight:700;src:url(/nunito-latin-700-normal.woff2)}
@font-face{font-family:Nunito;font-weight:800;src:url(/nunito-latin-800-normal.woff2)}
@font-face{font-family:Nunito;font-weight:900;src:url(/nunito-latin-900-normal.woff2)}
*{font-family:Inter,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{display:none}`;
const ROUND = () => {
  // Titres et chiffres en gras : police arrondie, comme « ui-rounded » sur iPhone.
  for (const el of document.querySelectorAll('div,span')) {
    const cs = getComputedStyle(el);
    if (el.childElementCount === 0 && +cs.fontWeight >= 800) el.style.fontFamily = 'Nunito';
  }
};
(async () => {
  const b = await chromium.launch();
  const shots = [
    { name: '01_tendances', path: '/', scheme: 'light' },
    { name: '02_fiche', path: '/repo/Infisical/infisical', scheme: 'light' },
    { name: '03_radar', path: '/radar', scheme: 'light' },
    { name: '04_suivis', path: '/following', scheme: 'light' },
    { name: '05_nuit', path: '/', scheme: 'dark' },
  ];
  for (const s of shots) {
    const ctx = await b.newContext({ viewport: { width: 440, height: 894 }, deviceScaleFactor: 3, locale: lang === 'fr' ? 'fr-FR' : 'en-US', colorScheme: s.scheme, isMobile: true, hasTouch: true });
    await ctx.route(/github\.io/, (r) => r.fulfill({ path: '../live-feed.json', contentType: 'application/json' }));
    await ctx.addInitScript(() => {
      localStorage.setItem('scout.prefs', JSON.stringify({ onboarded: true, notifRadar: true, notifFollowing: true }));
      localStorage.setItem('scout.follows', JSON.stringify({ ids: ['RinDig/icm-architect', 'Niko1221/Strata', 'thesysdev/openui', 'debpalash/VoiceStudio', 'Infisical/infisical', 'andrewyng/openworker'] }));
    });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log('pageerror', e.message));
    await pg.goto('http://127.0.0.1:8790' + s.path);
    await pg.addStyleTag({ content: FONT });
    await pg.waitForLoadState('networkidle').catch(() => {});
    await pg.waitForTimeout(2500);
    await pg.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => console.log('images incomplètes', s.name));
    await pg.evaluate(ROUND);
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: `${outDir}/${lang}_${s.name}.png` });
    await ctx.close();
  }
  await b.close();
})();
