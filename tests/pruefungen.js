// Laeuft IN der App (im Browser). Start-Zustand: nur Luxemburg ausgewaehlt, Startseite.
// Neue Region? Unten in MINDEST eintragen, mehr ist nicht noetig.
(async () => {
  // Mindestzahl Haeuser und Sterne-Haeuser je Region (rund 90 % vom Stand beim Eintragen)
  const MINDEST = {
    luxemburg: [1150, 12], belgien: [11500, 150], niederlande: [15500, 110], saarland: [1130, 9], rheinlandpfalz: [5300, 24],
    nordrheinwestfalen: [14000, 45], hessen: [7300, 17], niedersachsen: [7900, 10], schleswigholstein: [3000, 10], brandenburg: [2600, 2],
    badenwuerttemberg: [13500, 65], bayern: [18000, 70], thueringen: [2400, 3], sachsen: [4100, 8], mecklenburgvorpommern: [2000, 8], sachsenanhalt: [1800, 3], bremen: [620, 0], berlin: [4500, 17], hamburg: [2050, 14], slowakei: [4200, 0], grandest: [5500, 20], hautsdefrance: [4000, 11], iledefrance: [15200, 88], normandie: [3100, 11], bretagne: [4550, 24], paysdelaloire: [3750, 16], centrevaldeloire: [2250, 12], bourgognefranchecomte: [3100, 21], auvergnerhonealpes: [11200, 60], paca: [8000, 40], occitanie: [8400, 33], nouvelleaquitaine: [7950, 37], korsika: [1100, 0]
  };

  const bericht = [];
  const pruefe = (name, ok, info = '') => bericht.push({ name, ok: !!ok, info: String(info) });
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s);
  const wahl = () => JSON.parse(localStorage.getItem('bv-regionen') || '[]');
  const tippe = async s => { const e = $(s); if (!e) return false; e.click(); await warte(1200); return true; };

  try {
    // 1) Knoepfe: Laender
    for (const r of ['belgien', 'niederlande']) {
      await tippe(`[data-reg="${r}"]`); const an = wahl().includes(r);
      await tippe(`[data-reg="${r}"]`); const aus = !wahl().includes(r);
      pruefe(`Knopf ${r} an und aus`, an && aus);
    }
    // 2) Deutschland-Knopf und Bundeslaender
    await tippe('[data-deuoffen]');
    const laender = [...document.querySelectorAll('[data-bl]')].map(e => e.dataset.bl);
    pruefe('Deutschland klappt die Bundeslaender auf', laender.length >= 1, laender.length);
    for (const r of laender) {
      if (!$(`[data-bl="${r}"]`)) await tippe('[data-deuoffen]');
      await tippe(`[data-bl="${r}"]`); const an = wahl().includes(r);
      await tippe(`[data-bl="${r}"]`); const aus = !wahl().includes(r);
      pruefe(`Knopf ${r} an und aus`, an && aus);
    }
    if (!$('[data-deualle]')) await tippe('[data-deuoffen]');
    await tippe('[data-deualle]');
    pruefe('Alle Bundeslaender an', laender.every(r => wahl().includes(r)));
    await tippe('[data-deu]');
    pruefe('Deutschland schaltet alles aus', !laender.some(r => wahl().includes(r)), wahl());
    // Das letzte Land ausschalten: es muss eines uebrig bleiben, nicht "nichts passiert"
    if (!$('[data-bl]')) await tippe('[data-deuoffen]');
    await tippe(`[data-bl="${laender[0]}"]`);
    await tippe('[data-reg="luxemburg"]');
    await tippe(`[data-bl="${laender[0]}"]`);
    pruefe('Letztes Land laesst sich ausschalten', wahl().join() === 'luxemburg', wahl());

    // 3) Alles anschalten und warten, bis alle Haeuser geladen sind
    for (const r of ['belgien', 'niederlande']) await tippe(`[data-reg="${r}"]`);
    if (!$('[data-deualle]')) await tippe('[data-deuoffen]');
    await tippe('[data-deualle]');
    // Weit entfernte Regionen laedt die App erst bei Bedarf: hier alle holen
    const fehlt = Object.keys(window.BV_DATEIEN).filter(r => !window.BV_GELADEN[r]);
    if (fehlt.length) regionenLaden(fehlt);
    let vorher = -1, gleich = 0, h = [];
    for (let i = 0; i < 60 && gleich < 3; i++) {
      await warte(3000);
      h = alleHaeuser() || [];
      gleich = h.length === vorher && h.length > 0 ? gleich + 1 : 0;
      vorher = h.length;
    }

    // 4) Haeuser und Sterne je Region
    const zahl = {};
    for (const o of h) {
      const r = regionPunkt(o.p); if (!r) continue;
      const z = zahl[r] || (zahl[r] = [0, 0]); z[0]++; if (o.s > 0) z[1]++;
    }
    for (const r of ['luxemburg', 'belgien', 'niederlande', ...laender]) {
      const soll = MINDEST[r], ist = zahl[r] || [0, 0];
      pruefe(`Region ${r}`, soll ? ist[0] >= soll[0] && ist[1] >= soll[1] : ist[0] > 0, `${ist[0]} Haeuser, ${ist[1]} mit Stern` + (soll ? ` (mindestens ${soll[0]} / ${soll[1]})` : ' (ohne Vorgabe)'));
    }

    // 5) Kategorien und Telefonnummern
    for (const k of ['stern', 'ab100', 'bis99']) {
      const n = h.filter(KAT[k]).length;
      pruefe(`Kategorie ${k}`, n >= 20, n);
    }
    const mitTel = h.filter(o => o.t);
    const gueltig = mitTel.filter(o => /^\+?[\d\s()\/.\-;,]{6,}/.test(o.t));
    pruefe('Telefonnummern lesbar', mitTel.length > 0 && gueltig.length >= mitTel.length * 0.99, `${gueltig.length} von ${mitTel.length}`);

    // 6) Suche nach einem bekannten Haus
    location.hash = ''; await warte(2500);
    const feld = $('#hausq');
    if (feld) {
      feld.value = 'Mosconi'; feld.dispatchEvent(new Event('input', { bubbles: true }));
      feld.closest('form').requestSubmit(); await warte(6000);
    }
    pruefe('Suche findet Mosconi', feld && $('main').innerText.includes('Mosconi'));
    pruefe('Telefonknopf beim Suchergebnis', $('main a[href^="tel:+"]'));
  } catch (e) {
    pruefe('Pruefung ist durchgelaufen', false, e.message);
  }
  return bericht;
})()
