// Startet die veroeffentlichte App in einem Browser im Handy-Format und fuehrt pruefungen.js darin aus.
// Laeuft bei GitHub (.github/workflows/app-pruefen.yml). Ende mit Fehler = GitHub schickt eine E-Mail.
const fs = require('fs');
const { chromium, devices } = require('playwright');
const ADRESSE = process.env.APP || 'https://app.bonsvivants.lu/';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ ...devices['Pixel 7'], locale: 'de-DE' });
  // Besuchszaehler und Gaestestimmen nicht anfassen, damit der Test nirgends mitzaehlt
  await context.route(/goatcounter\.com|gc\.zgo\.at|bonsvivants-zaehler/, r => r.abort());
  const page = await context.newPage();
  const fehler = [], kaputt = [];
  page.on('pageerror', e => fehler.push(e.message));
  page.on('response', r => {
    const u = new URL(r.url());
    if (u.origin !== new URL(ADRESSE).origin || !u.pathname.endsWith('.js')) return;
    // Fehlende Datei: der Server antwortet dann mit der Startseite statt mit JavaScript
    if (r.status() >= 400 || !/javascript/.test(r.headers()['content-type'] || '')) kaputt.push(`${u.pathname} (${r.status()})`);
  });

  await page.goto(ADRESSE, { waitUntil: 'load', timeout: 120000 });
  await page.evaluate(() => { localStorage.setItem('bv-regionen', '["luxemburg"]'); sessionStorage.clear(); });
  await page.reload({ waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(5000);

  const bericht = await page.evaluate(fs.readFileSync(__dirname + '/pruefungen.js', 'utf8'));
  bericht.push({ name: 'Keine Programmfehler', ok: !fehler.length, info: [...new Set(fehler)].slice(0, 5).join(' | ') });
  bericht.push({ name: 'Alle Programmdateien vorhanden', ok: !kaputt.length, info: kaputt.join(', ') });
  await browser.close();

  const zeilen = bericht.map(b => `${b.ok ? 'OK    ' : 'FEHLER'}  ${b.name}${b.info ? '  -  ' + b.info : ''}`);
  console.log(zeilen.join('\n'));
  const nein = bericht.filter(b => !b.ok);
  const text = nein.length ? `${nein.length} Pruefung(en) fehlgeschlagen` : `Alle ${bericht.length} Pruefungen bestanden`;
  console.log('\n' + text);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${text}\n\n\`\`\`\n${zeilen.join('\n')}\n\`\`\`\n`);
  for (const b of nein) console.log(`::error::${b.name} ${b.info}`);
  process.exit(nein.length ? 1 : 0);
})().catch(e => { console.log('::error::Test abgebrochen: ' + e.message); process.exit(1); });
