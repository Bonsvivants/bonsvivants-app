// Rechnet die Haeuserliste fuer "nur Luxemburg" einmal vorab und schreibt snapshot-lu.js.
// Aufruf: node tools/bauen.js            (schreibt snapshot-lu.js)
//         node tools/bauen.js --pruefen  (nur pruefen, ob snapshot-lu.js zu den Daten passt; Exitcode 1 wenn nicht)
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dateien = [...html.matchAll(/<script[^>]*src="([^"]+\.js)"/g)].map(m => m[1]).filter(f => !/^snapshot/.test(f) && !/count|app\.js/.test(f));
const ALLE = { luxemburg: "osm-lu.js", belgien: "osm-be.js", niederlande: "osm-nl.js", saarland: "osm-sl.js", rheinlandpfalz: "osm-rp.js", nordrheinwestfalen: "osm-nrw.js", hessen: "osm-he.js", niedersachsen: "osm-ni.js" };
const FAELLE = [{ name: "lu", var: "SNAP_LU", regionen: ["luxemburg"] }, { name: "alle", var: "SNAP_ALLE", regionen: Object.keys(ALLE) }];
const fall = FAELLE.find(f => f.name === (process.argv.find(a => a.startsWith("--fall="))||"").slice(7));
if (!fall) { // ohne --fall: alle Faelle nacheinander
  const { spawnSync } = require("child_process");
  let rc = 0; for (const f of FAELLE) rc = spawnSync(process.execPath, [__filename, "--fall=" + f.name, ...process.argv.slice(2).filter(a => !a.startsWith("--fall="))], { stdio: "inherit" }).status || rc;
  process.exit(rc);
}
const liste = [...dateien, ...fall.regionen.map(r => ALLE[r]), "app.js"];
const hash = crypto.createHash("sha1");
for (const f of [...liste, "tools/bauen.js"]) hash.update(f).update(fs.readFileSync(path.join(root, f)));
const stand = hash.digest("hex").slice(0, 16);
const ziel = path.join(root, "snapshot-" + fall.name + ".js");
if (process.argv.includes('--pruefen')) {
  const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, 'utf8').slice(0, 200) : '';
  if (!alt.includes(stand)) { console.error('snapshot-" + fall.name + ".js ist veraltet: bitte \"node tools/bauen.js\" ausfuehren'); process.exit(1); }
  console.log("snapshot-" + fall.name + ".js passt zu den Daten"); process.exit(0);
}
const mk = () => { const f = function () {}; return new Proxy(f, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : mk(), apply: () => mk(), construct: () => mk(), set: () => true }); };
const speicher = {};
const win = { localStorage: { getItem: k => speicher[k] ?? null, setItem: (k, v) => { speicher[k] = String(v); }, removeItem: k => { delete speicher[k]; } }, navigator: { language: 'de', languages: ['de'] }, location: { hash: '', search: '', href: 'http://x/', hostname: 'app.bonsvivants.lu', pathname: '/' }, document: mk(), addEventListener() {}, removeEventListener() {}, matchMedia: () => mk(), requestAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, fetch: () => new Promise(() => {}), performance, console, Intl, URL, Date, Math, JSON, AbortSignal, Map, Set, URLSearchParams, TextEncoder, TextDecoder, encodeURIComponent, decodeURIComponent, innerWidth: 1000, innerHeight: 800, scrollTo() {}, scrollY: 0, ResizeObserver: function () { return { observe() {} }; }, IntersectionObserver: function () { return { observe() {} }; }, history: mk(), Image: function () {}, XMLHttpRequest: function () {}, Event: function () {}, CustomEvent: function () {}, crypto: {} };
win.window = win; win.self = win; win.globalThis = win;
win.BV_REGIONEN = fall.regionen; win.BV_GELADEN = Object.fromEntries(fall.regionen.map(r => [r, 1])); win.BV_DATEIEN = Object.fromEntries(Object.entries(ALLE).map(([r, f]) => [r, [f]]));
const ctx = vm.createContext(win);
for (const f of liste) { try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }); } catch (e) { if (f !== 'app.js') throw e; } }
vm.runInContext('alleHaeuser()', ctx);
const [basis, erg, bis] = vm.runInContext(`[fdBasis, fdAlle, Object.values(SCHLIESST).map(s => s.ab).sort()[0] || '9999-12-31']`, ctx);
const ids = new Map(vm.runInContext('D.items', ctx).map((r, i) => [r, i]));

const probleme = [];
const roh = JSON.stringify(erg, function (k, v) {
  if (k === 'test' && v && typeof v === 'object' && this.n !== undefined) return { __d: ids.get(v) };
  if (typeof v === 'function') probleme.push('Funktion in ' + k);
  if (typeof v === 'number' && !isFinite(v)) probleme.push('Zahl ' + v + ' in ' + k);
  return v;
});
if (probleme.length) { console.error('Nicht speicherbar:', [...new Set(probleme)].slice(0, 5)); process.exit(2); }
fs.writeFileSync(ziel, `/* stand:${stand} (automatisch erzeugt mit node tools/bauen.js, nicht von Hand aendern) */\nwindow.${fall.var} = { stand: '${stand}', bis: '${bis}', haeuser: ${roh} };\n`);
console.log('geschrieben:', ziel, 'Haeuser', erg.length, 'Groesse KB', Math.round(fs.statSync(ziel).size / 1024));
