// Baut aus dem Ordner inhalte/ die Themen der App (Inhaltspakete).
// Aufruf: node scripts/inhalte.mjs   (läuft auch automatisch vor dev, test und build)
//
// Aufbau und Schreibweise: siehe inhalte/LIESMICH.md
//
// Erzeugt src/content/gen/<thema>.ts (je Thema ein Paket) und src/content/gen/katalog.ts.
// IDs entstehen aus Ordner-, Datei-, Frage- und Kartentexten. Kommt etwas dazu, bleibt der Lernstand
// des Rests erhalten; wird ein Text umgeschrieben, beginnt nur dieser Eintrag neu.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseMarkup } from '../src/lib/markup.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const ICONS = ['sigma', 'code', 'atom', 'languages', 'calculator', 'cpu', 'database', 'flask', 'globe', 'book', 'brain', 'palette', 'music', 'landmark', 'leaf', 'heart', 'briefcase', 'dumbbell', 'binary', 'lightbulb', 'layers', 'graduation', 'printer'];
const FARBEN = ['#4d8dff', '#38bdf8', '#22d3ee', '#2dd4bf', '#6d9bff', '#818cf8', '#5eb8ff', '#34c8b4', '#7dd3fc', '#93a8ff'];

export const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'x';

/** „03 Schleifen.md“ → „Schleifen“ (Nummer vorne dient nur der Reihenfolge). */
const ohneNummer = (name) => name.replace(/\.md$/i, '').replace(/^\d+[\s._-]*/, '').trim() || name;

function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
/** Antworten stabil mischen (gleiche Frage → gleiche Reihenfolge). */
function mischen(list, seed) {
  const rnd = seeded(seed);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

class Fehler extends Error {}
const fehler = (datei, text) => {
  throw new Fehler(`${datei}: ${text}`);
};

/** Vergibt eindeutige IDs innerhalb eines Pakets. */
function idVergabe() {
  const used = new Map();
  return (basis) => {
    const n = (used.get(basis) ?? 0) + 1;
    used.set(basis, n);
    return n === 1 ? basis : `${basis}-${n}`;
  };
}

/** Zerlegt eine Kapitel-Datei in Kopf, Lektionstext und die Sonderblöcke (fragen, karten, vokabeln, aufgaben). */
function zerlegeKapitel(raw) {
  let text = raw.replace(/\r/g, '');
  const kopf = {};
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (fm) {
    for (const zeile of fm[1].split('\n')) {
      const m = zeile.match(/^(\w+):\s*(.*)$/);
      if (m) kopf[m[1].toLowerCase()] = m[2].trim();
    }
    text = text.slice(fm[0].length);
  }
  const sonder = [];
  text = text.replace(/^```(fragen|karten|vokabeln|aufgaben)([^\n]*)\n([\s\S]*?)^```\s*$/gm, (_, art, rest, inhalt) => {
    sonder.push({ art, info: rest.trim(), inhalt });
    return '';
  });
  return { kopf, lektion: text.trim(), sonder };
}

function frageAusJson(f, datei) {
  if (!f || typeof f.frage !== 'string' || f.frage.trim().length < 3) fehler(datei, `Frage ohne Text: ${JSON.stringify(f).slice(0, 80)}`);
  const basis = {
    prompt: f.frage.trim(),
    explanation: f.erklaerung ?? f.erklärung ?? '',
    difficulty: [1, 2, 3].includes(f.schwierigkeit) ? f.schwierigkeit : 1,
    ...(f.code ? { code: String(f.code).replace(/\n$/, ''), lang: f.sprache ?? 'text' } : {}),
  };
  if (f.zeilen && f.fehlerzeile !== undefined) {
    if (f.fehlerzeile < 1 || f.fehlerzeile > f.zeilen.length) fehler(datei, `„${f.frage}“: fehlerzeile außerhalb der Zeilen`);
    return { ...basis, type: 'line', lines: f.zeilen, correct: [f.fehlerzeile - 1], lang: f.sprache ?? 'text' };
  }
  if (f.reihenfolge) {
    if (f.reihenfolge.length < 2) fehler(datei, `„${f.frage}“: reihenfolge braucht mindestens 2 Zeilen`);
    return { ...basis, type: 'order', lines: f.reihenfolge, lang: f.sprache ?? 'text' };
  }
  if (typeof f.wahr === 'boolean') return { ...basis, type: 'truefalse', correct: [f.wahr ? 1 : 0] };
  if (f.antwort !== undefined) {
    const answers = (Array.isArray(f.antwort) ? f.antwort : [f.antwort]).map(String);
    const modus = { zahl: 'number', term: 'expr', text: 'text', vokabel: 'vokabel', number: 'number', expr: 'expr' }[f.modus ?? 'text'];
    if (!modus) fehler(datei, `„${f.frage}“: unbekannter modus „${f.modus}“`);
    return { ...basis, type: 'input', answers, answerMode: modus, ...(f.toleranz !== undefined ? { tolerance: f.toleranz } : {}) };
  }
  if (f.richtig !== undefined) {
    const richtig = Array.isArray(f.richtig) ? f.richtig.map(String) : [String(f.richtig)];
    const falsch = (f.falsch ?? []).map(String);
    if (!falsch.length) fehler(datei, `„${f.frage}“: braucht auch „falsch“-Antworten`);
    const alle = [...richtig, ...falsch].map((x) => x.trim());
    const doppelt = alle.find((x, i) => alle.indexOf(x) !== i);
    if (doppelt !== undefined) fehler(datei, `„${f.frage}“: Antwort „${doppelt}“ steht doppelt da`);
    const options = f.mischen === false ? [...richtig, ...falsch] : mischen([...richtig, ...falsch], f.frage);
    const correct = richtig.map((r) => options.indexOf(r));
    return { ...basis, type: Array.isArray(f.richtig) && f.richtig.length > 1 ? 'multi' : 'single', options, correct };
  }
  return fehler(datei, `„${f.frage}“: unklar, welche Art Frage (richtig/falsch, wahr, antwort, zeilen+fehlerzeile oder reihenfolge fehlt)`);
}

function aufgabeAusJson(a, datei) {
  if (!a || typeof a.aufgabe !== 'string') fehler(datei, `Aufgabe ohne Text: ${JSON.stringify(a).slice(0, 80)}`);
  const modus = { zahl: 'number', term: 'expr', gleichung: 'equation', text: 'text', code: 'self', number: 'number', expr: 'expr', equation: 'equation', self: 'self' }[a.modus ?? 'text'];
  if (!modus) fehler(datei, `Aufgabe „${a.aufgabe.slice(0, 40)}“: unbekannter modus „${a.modus}“`);
  if (modus === 'self' && !a.musterloesung) fehler(datei, `Code-Aufgabe „${a.aufgabe.slice(0, 40)}“ braucht „musterloesung“`);
  if (modus !== 'self' && a.loesung === undefined) fehler(datei, `Aufgabe „${a.aufgabe.slice(0, 40)}“ braucht „loesung“`);
  return {
    ...(a.titel ? { title: a.titel } : {}),
    prompt: a.aufgabe,
    mode: modus,
    answer: String(a.loesung ?? ''),
    hints: a.tipps ?? [],
    solution: a.rechenweg ?? [],
    difficulty: [1, 2, 3].includes(a.schwierigkeit) ? a.schwierigkeit : 2,
    ...(a.variable ? { variable: a.variable } : {}),
    ...(a.toleranz !== undefined ? { tolerance: a.toleranz } : {}),
    ...(modus === 'self' ? { solutionCode: String(a.musterloesung).replace(/\n$/, ''), lang: a.sprache ?? 'text', explain: a.erklaerung ?? '' } : {}),
  };
}

const FLAGGEN = { en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', it: '🇮🇹', la: '🏛️', de: '🇩🇪' };

/** Liest ein Thema (Ordner) und gibt das Inhaltspaket zurück. */
export function baueThema(ordner) {
  const name = path.basename(ordner);
  const metaDatei = path.join(ordner, 'thema.json');
  const meta = fs.existsSync(metaDatei) ? JSON.parse(fs.readFileSync(metaDatei, 'utf8')) : {};
  const themaSlug = slug(meta.name ?? ohneNummer(name));
  const packId = `t-${themaSlug}`;
  const seed = seeded(themaSlug);
  const subject = {
    id: `subj-${themaSlug}`,
    name: meta.name ?? ohneNummer(name),
    icon: ICONS.includes(meta.icon) ? meta.icon : 'book',
    color: meta.farbe ?? FARBEN[Math.floor(seed() * FARBEN.length)],
    ...(meta.beschreibung ? { description: meta.beschreibung } : {}),
    lang: meta.sprache ?? 'de-DE',
    ...(meta.schule === false ? { schule: false } : {}),
  };
  const pack = { id: packId, version: 0, subject, nodes: [], questions: [], cards: [], exercises: [] };
  const id = idVergabe();

  /** Originalseiten aus seiten.json (erzeugt von scripts/seiten.mjs) als Material des Ordners. */
  const seitenVon = (dir, nodeId, geerbt) => {
    const datei = path.join(dir, 'seiten.json');
    if (!fs.existsSync(datei)) return geerbt;
    const liste = JSON.parse(fs.readFileSync(datei, 'utf8')).map((s, i) => ({
      id: `${packId}-s-${s.datei.replace(/\.[^.]+$/, '')}`, subjectId: subject.id, nodeId, title: s.titel, kind: s.art, mime: s.mime, text: '', order: i + 1, remote: `seiten/${s.datei}`,
    }));
    (pack.pages ??= []).push(...liste);
    return liste;
  };
  /** „1-3, 5“ → IDs der Seiten 1, 2, 3 und 5 */
  const seitenIds = (angabe, seiten, rel) =>
    angabe.split(',').flatMap((teil) => {
      const m = teil.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (!m) fehler(rel, `„seiten: ${angabe}“ verstehe ich nicht (richtig z. B. „1-3, 5“)`);
      const von = +m[1], bis = +(m[2] ?? m[1]);
      return Array.from({ length: Math.max(0, bis - von + 1) }, (_, i) => seiten[von + i - 1]?.id ?? fehler(rel, `Originalseite ${von + i} gibt es nicht (vorhanden: ${seiten.length})`));
    });

  const walk = (dir, parentId, pfad, geerbt = []) => {
    const seiten = seitenVon(dir, parentId, geerbt);
    const eintraege = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => !e.name.startsWith('.') && !e.name.startsWith('_') && (e.isDirectory() || /\.md$/i.test(e.name)))
      .sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }));
    let order = 0;
    for (const e of eintraege) {
      const voll = path.join(dir, e.name);
      const rel = path.relative(path.dirname(ordner), voll).replace(/\\/g, '/');
      const titelAusName = ohneNummer(e.name);
      const nodeId = id(`${packId}-${[...pfad, slug(titelAusName)].join('-')}`);
      if (e.isDirectory()) {
        pack.nodes.push({ id: nodeId, subjectId: subject.id, parentId, title: titelAusName, order: ++order, blocks: [], packId });
        walk(voll, nodeId, [...pfad, slug(titelAusName)], seiten);
        continue;
      }
      const { kopf, lektion, sonder } = zerlegeKapitel(fs.readFileSync(voll, 'utf8'));
      const blocks = parseMarkup(lektion).map((b, i) => ({ ...b, id: `${nodeId}-b${i}` }));
      pack.nodes.push({ id: nodeId, subjectId: subject.id, parentId, title: kopf.titel ?? titelAusName, order: ++order, blocks, ...(kopf.beschreibung ? { description: kopf.beschreibung } : {}), ...(kopf.seiten ? { pageIds: seitenIds(kopf.seiten, seiten, rel) } : {}), packId });
      const qid = idVergabe();
      for (const s of sonder) {
        if (s.art === 'fragen' || s.art === 'aufgaben') {
          let liste;
          try {
            liste = JSON.parse(s.inhalt);
          } catch (err) {
            fehler(rel, `\`\`\`${s.art}-Block ist kein gültiges JSON (${err.message})`);
          }
          if (!Array.isArray(liste)) fehler(rel, `\`\`\`${s.art}-Block muss eine Liste [ … ] sein`);
          for (const x of liste) {
            if (s.art === 'fragen') {
              const q = frageAusJson(x, rel);
              pack.questions.push({ id: qid(`${nodeId}-f-${slug(q.prompt)}`), nodeId, ...q });
            } else {
              const ex = aufgabeAusJson(x, rel);
              pack.exercises.push({ id: qid(`${nodeId}-a-${slug(ex.title ?? ex.prompt)}`), nodeId, ...ex });
            }
          }
        } else if (s.art === 'karten') {
          for (const zeile of s.inhalt.split('\n')) {
            if (!zeile.trim() || zeile.trim().startsWith('//')) continue;
            const [vorne, ...hinten] = zeile.split('::');
            if (!hinten.length) fehler(rel, `Karte ohne „::“: ${zeile}`);
            const front = vorne.trim().replace(/\\n/g, '\n');
            pack.cards.push({ id: qid(`${nodeId}-k-${slug(front)}`), nodeId, front, back: hinten.join('::').trim().replace(/\\n/g, '\n') });
          }
        } else if (s.art === 'vokabeln') {
          const sprache = (s.info || 'en').slice(0, 2).toLowerCase();
          const flagge = FLAGGEN[sprache] ?? '🌍';
          const ziel = { en: 'Englische', es: 'Spanische', fr: 'Französische', it: 'Italienische', la: 'Lateinische' }[sprache] ?? 'Fremdsprache';
          const woerter = s.inhalt
            .split('\n')
            .filter((z) => z.trim() && !z.trim().startsWith('//'))
            .map((z) => {
              const [wort, de, hinweis] = z.split('::').map((x) => x?.trim());
              if (!wort || !de) fehler(rel, `Vokabel braucht „wort :: deutsch“: ${z}`);
              return { wort, de, hinweis };
            });
          const alleDe = [...new Set(woerter.map((w) => w.de))];
          for (const w of woerter) {
            const z = qid(`${nodeId}-v-${slug(w.wort)}`);
            pack.cards.push({ id: `${z}-hin`, nodeId, front: `${flagge} ${w.wort}`, back: `🇩🇪 ${w.de}${w.hinweis ? `\n${w.hinweis}` : ''}` });
            pack.cards.push({ id: `${z}-rueck`, nodeId, front: `🇩🇪 ${w.de}`, back: `${flagge} ${w.wort}` });
            const falsch = mischen(alleDe.filter((d) => d !== w.de), z).slice(0, 3);
            if (falsch.length === 3) {
              const options = mischen([w.de, ...falsch], `${z}#pos`);
              pack.questions.push({ id: `${z}-auswahl`, nodeId, type: 'single', prompt: `Was bedeutet ${flagge} **${w.wort}**?`, options, correct: [options.indexOf(w.de)], explanation: `${w.wort} – ${w.de}`, difficulty: 1 });
            }
            pack.questions.push({ id: `${z}-schreiben`, nodeId, type: 'input', answerMode: 'vokabel', prompt: `Übersetze ins ${ziel === 'Fremdsprache' ? 'Fremdsprachliche' : ziel}: 🇩🇪 „${w.de}“`, answers: [w.wort], explanation: `${w.de} – ${w.wort}`, difficulty: 2 });
          }
        }
      }
    }
  };
  walk(ordner, null, []);
  // Platz im Lernstoff merken, der Gerätespeicher sortiert sonst alphabetisch nach Kennung
  for (const liste of [pack.questions, pack.cards, pack.exercises]) liste.forEach((x, i) => (x.order = i));
  const hash = crypto.createHash('sha1').update(JSON.stringify(pack)).digest('hex');
  pack.version = parseInt(hash.slice(0, 8), 16) || 1;
  return pack;
}

/** Alle Themen aus einem inhalte-Ordner. */
export function baueAlle(quelle) {
  if (!fs.existsSync(quelle)) return [];
  return fs
    .readdirSync(quelle, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && !e.name.startsWith('_'))
    .sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }))
    .map((e) => baueThema(path.join(quelle, e.name)));
}

function schreibe(packs, ziel) {
  fs.rmSync(ziel, { recursive: true, force: true });
  fs.mkdirSync(ziel, { recursive: true });
  const kopf = '// AUTOMATISCH ERZEUGT von scripts/inhalte.mjs aus dem Ordner inhalte/ – nicht von Hand ändern.\n';
  for (const p of packs) {
    fs.writeFileSync(path.join(ziel, `${p.id}.ts`), `${kopf}import type { ContentPack } from '../../lib/types';\n\nconst pack: ContentPack = ${JSON.stringify(p)};\n\nexport default pack;\n`);
  }
  const eintraege = packs.map(
    (p) =>
      `  { id: ${JSON.stringify(p.id)}, name: ${JSON.stringify(p.subject.name)}, description: ${JSON.stringify(p.subject.description ?? '')}, icon: ${JSON.stringify(p.subject.icon)}, color: ${JSON.stringify(p.subject.color)}, version: ${p.version}, load: () => import('./${p.id}').then((m) => m.default) },`,
  );
  fs.writeFileSync(path.join(ziel, 'katalog.ts'), `${kopf}import type { PackInfo } from '../catalog';\n\nexport const KATALOG: PackInfo[] = [\n${eintraege.join('\n')}\n];\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const packs = baueAlle(path.join(ROOT, 'inhalte'));
    schreibe(packs, path.join(ROOT, 'src', 'content', 'gen'));
    if (!packs.length) console.log('inhalte/: noch keine Themen.');
    for (const p of packs) console.log(`${p.subject.name}: ${p.nodes.length} Kapitel, ${p.questions.length} Fragen, ${p.cards.length} Karten, ${p.exercises.length} Aufgaben${p.pages ? `, ${p.pages.length} Originalseiten` : ''}`);
  } catch (err) {
    if (err instanceof Fehler) {
      console.error(`Fehler in inhalte/${err.message}`);
      process.exit(1);
    }
    throw err;
  }
}
