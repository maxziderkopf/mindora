// Erzeugt die natürlichen Vorlesestimmen: je Lektion und Stimme eine MP3 in public/stimmen/<stimme>/<prüfsumme>.mp3
// und die Satzanfänge in src/content/stimmen.json. Vorhandene Dateien bleiben, nicht mehr gebrauchte werden entfernt.
// In Spanisch-Lektionen spricht die gewählte Stimme das Deutsche und Álvaro das Spanische.
//
// Neuer Stoff wird auf GitHub von selbst mit Hyunsu aufgenommen (.github/workflows/stimmen.yml).
//
// Aufruf: npm run stimmen                    alle Stimmen (braucht Internet und einmalig: python -m pip install edge-tts)
//         npm run stimmen -- --nur hyunsu    nur diese Stimme, vorhandene andere bleiben
//         npm run stimmen -- --minuten 25    nach dieser Zeit aufhören; Fertiges bleibt, der Rest kommt beim nächsten Aufruf
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';

const WURZEL = path.resolve(import.meta.dirname, '..');
const ZIEL = path.join(WURZEL, 'public/stimmen');
const PLAN = path.join(WURZEL, 'src/content/stimmen.json');
const angabe = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null);
const NUR = angabe('--nur');
const MINUTEN = angabe('--minuten');

const vite = await createServer({ root: WURZEL, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
let auftraege = [];
let stimmen;
const lektionen = new Map();
try {
  const { STIMMEN, FREMDSPRACHEN, PROBE, vorleseTexte, textPruefsumme } = await vite.ssrLoadModule('/src/lib/stimmen.ts');
  const { lektionTeile, wortlisten } = await vite.ssrLoadModule('/src/lib/sprachen.ts');
  const { KATALOG } = await vite.ssrLoadModule('/src/content/gen/katalog.ts');
  stimmen = STIMMEN;
  if (NUR && !STIMMEN.some((s) => s.id === NUR)) throw new Error(`Die Stimme „${NUR}“ gibt es nicht.`);
  lektionen.set(textPruefsumme([PROBE]), { titel: 'Hörprobe', texte: [PROBE] });
  const packs = await Promise.all(KATALOG.map((p) => p.load()));
  packs.sort((a, b) => (a.subject.schule === false) - (b.subject.schule === false)); // Schulstoff zuerst
  for (const pack of packs) {
    const sprache = (pack.subject.lang ?? 'de-DE').slice(0, 2);
    const fremd = FREMDSPRACHEN[sprache];
    if (sprache !== 'de' && !fremd) {
      console.log(`${pack.subject.name}: Für diese Sprache gibt es noch keine Stimme, sie bleibt bei der Gerätestimme.`);
      continue;
    }
    for (const n of pack.nodes.filter((x) => x.blocks.length)) {
      const texte = vorleseTexte(n, pack.subject.lang ?? 'de-DE').map((t) => t.text);
      const teile = fremd && lektionTeile(texte, wortlisten(pack.cards)).map((satz) => satz.map((t) => ({ ...t, dienst: t.lang === 'de' ? null : fremd })));
      lektionen.set(textPruefsumme(texte), { titel: n.title, texte, teile });
    }
  }
} finally {
  await vite.close();
}

const alt = fs.existsSync(PLAN) ? JSON.parse(fs.readFileSync(PLAN, 'utf8')) : {};
const neu = {};
for (const [summe, l] of lektionen) {
  neu[summe] = {};
  for (const s of stimmen) {
    const datei = path.join(ZIEL, s.id, `${summe}.mp3`);
    const zeiten = alt[summe]?.[s.id];
    if (zeiten?.length === l.texte.length + 1 && fs.existsSync(datei)) neu[summe][s.id] = zeiten;
    else if (!NUR || s.id === NUR) auftraege.push({ summe, stimme: s.id, dienst: s.dienst, datei, titel: l.titel, texte: l.texte, teile: l.teile, ausgleich: s.ausgleich ?? 0 });
  }
}

const sichern = () => fs.writeFileSync(PLAN, JSON.stringify(neu) + '\n');
let fertig = 0;
// Stimme für Stimme in der Reihenfolge aus stimmen.ts, damit die wichtigste zuerst vollständig ist
auftraege.sort((x, y) => stimmen.findIndex((s) => s.id === x.stimme) - stimmen.findIndex((s) => s.id === y.stimme));
if (auftraege.length) {
  console.log(`${auftraege.length} Tondateien werden erzeugt …`);
  for (const s of stimmen) fs.mkdirSync(path.join(ZIEL, s.id), { recursive: true });
  const py = spawn('python', [path.join(import.meta.dirname, 'stimmen.py')], { stdio: ['pipe', 'pipe', 'inherit'], env: { ...process.env, PYTHONUTF8: '1', MINUTEN: MINUTEN ?? '' } });
  py.stdin.end(JSON.stringify(auftraege.map(({ dienst, datei, texte, teile, ausgleich }) => ({ dienst, datei, texte, teile, ausgleich }))));
  let rest = '';
  py.stdout.setEncoding('utf8').on('data', (d) => {
    const zeilen = (rest + d).split('\n');
    rest = zeilen.pop();
    for (const z of zeilen.filter(Boolean)) {
      const { nr, zeiten, fehler: f } = JSON.parse(z);
      const a = auftraege[nr];
      if (zeiten) {
        neu[a.summe][a.stimme] = zeiten;
        sichern();
        fertig++;
      }
      console.log(zeiten ? `✓ ${a.stimme}: ${a.titel} (${Math.round(zeiten.at(-1) / 1000)} s)` : `✗ ${a.stimme}: ${a.titel} – ${f}`);
    }
  });
  await new Promise((r) => { py.on('close', r); py.on('error', (e) => { console.error(`Python fehlt: ${e.message}`); r(); }); });
}

sichern();
const offen = auftraege.length - fertig;
if (!offen) {
  // Dateien zu geändertem oder gelöschtem Stoff und zu entfernten Stimmen aufräumen
  for (const ordner of fs.existsSync(ZIEL) ? fs.readdirSync(ZIEL) : []) {
    for (const f of fs.readdirSync(path.join(ZIEL, ordner))) {
      if (f.endsWith('.mp3') && !neu[f.slice(0, -4)]?.[ordner]) fs.rmSync(path.join(ZIEL, ordner, f));
    }
  }
}
console.log(offen ? `${offen} Tondateien fehlen noch. Einfach noch einmal starten, Fertiges bleibt erhalten.` : `Fertig: ${lektionen.size - 1} Lektionen, ${NUR ? `aufgenommen mit ${NUR}` : `${stimmen.length} Stimmen`}.`);
process.exitCode = offen ? 1 : 0;
