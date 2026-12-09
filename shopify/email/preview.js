// Previews of the confirmation emails: node shopify/email/preview.js <out dir>  (writes HTML files and PNG screenshots)
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, 'english-libros-emails.gs'), 'utf8');
const sandbox = { module: { exports: {} } }; vm.runInNewContext(src, sandbox);
const { buildEmail } = sandbox.module.exports;
const out = process.argv[2] || path.join(__dirname, 'preview');
fs.mkdirSync(out, { recursive: true });
const demo = {
  en: { school: 'Riverside International School', city: 'Valencia', students: '500–1,000', stages: 'Infant, Primary', name: 'Laura Martin', role: 'Head of English',
        email: 'laura@example.com', phone: '+34 600 000 000', month: 'March', term: 'Spring, World Book Day', order: '#1024',
        message: 'We would love a fair the week of World Book Day.\nCould you also bring books for Year 6?' },
  es: { school: 'Colegio Bilingüe Los Pinos', city: 'Zaragoza', students: '200–500', stages: 'Infant, Primary', name: 'Marta López', role: 'Coordinación de inglés',
        email: 'marta@example.com', phone: '600 000 000', month: 'November', term: 'Autumn, Before Christmas', order: '#1024',
        message: 'Nos encantaría hacer la feria antes de Navidad.\n¿Podéis traer también libros para 6.º?' }
};
const files = [];
for (const lang of ['es', 'en']) for (const type of ['fair', 'order', 'other']) {
  const d = Object.assign({}, demo[lang]); if (type === 'other') d.order = '';
  const m = buildEmail(type, lang, d, false);
  const f = path.join(out, `${type}-${lang}.html`); fs.writeFileSync(f, m.html); files.push(f);
  console.log(type, lang, '|', m.subject);
}
const t = buildEmail('fair', 'es', demo.es, true); fs.writeFileSync(path.join(out, 'team-fair-es.html'), t.html); files.push(path.join(out, 'team-fair-es.html'));
(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  for (const [vp, w] of [['desktop', 720], ['mobile', 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    for (const f of files) {
      await p.goto('file://' + f, { waitUntil: 'load' }); await p.waitForTimeout(600);
      await p.screenshot({ path: f.replace('.html', `-${vp}.png`), fullPage: true });
    }
    await p.close();
  }
  await b.close();
})();
