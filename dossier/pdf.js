// Renders dossier-es.html / dossier-en.html to A4 PDFs (+ PNG previews in PREVIEW dir if set).
// Needs a local server at the repo root: python3 -m http.server 8766 --bind 127.0.0.1
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname;
const PREVIEW = process.env.PREVIEW;
(async () => {
  const br = await chromium.launch();
  for (const [lang, name] of [['es', 'ES'], ['en', 'EN']]) {
    const pg = await br.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: PREVIEW ? 1.5 : 1 });
    await pg.goto(`http://127.0.0.1:8766/dossier/dossier-${lang}.html`, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const over = await pg.evaluate(() => [...document.querySelectorAll('.page')].map(p => {
      const r = p.getBoundingClientRect(); const cta = p.querySelector('.cta, .foot');
      let maxB = 0; p.querySelectorAll(':scope > *:not(.cta):not(.foot)').forEach(e => { maxB = Math.max(maxB, e.getBoundingClientRect().bottom); });
      return { free_px: Math.round((cta ? cta.getBoundingClientRect().top : r.bottom) - maxB) };
    }));
    console.log(lang, 'space left above footer per page (px):', JSON.stringify(over));
    await pg.pdf({ path: path.join(OUT, `English-Libros-dossier-${name}.pdf`), format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    if (PREVIEW) {
      const pages = await pg.$$('.page');
      for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(PREVIEW, `dossier-${lang}-p${i + 1}.png`) });
    }
    await pg.close();
  }
  await br.close();
})();
