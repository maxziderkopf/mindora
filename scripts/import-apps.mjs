// Übernimmt die Inhalte von Max' früheren Lern-Apps als Mindora-Inhaltspakete:
//   C++-Lernapp, OOP-Lernseite, Vokabeln (aus dem Vault „ZweitesGehirn“) und 3D-Druck Wissen.
// Aufruf:  node scripts/import-apps.mjs
// Die Quellordner lassen sich über Umgebungsvariablen ändern (siehe QUELLEN).
// Erzeugt src/content/pack-cpp.ts, pack-oop.ts, pack-vokabeln.ts, pack-3d-druck.ts.
// IDs sind stabil (aus den Original-IDs bzw. bei Vokabeln aus dem Wort selbst), damit ein erneuter Import den Lernstand behält.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import os from 'node:os';
import crypto from 'node:crypto';

const DOCS = path.join(os.homedir(), 'Documents');
const QUELLEN = {
  cpp: process.env.QUELLE_CPP ?? path.join(DOCS, 'Claude', 'C++', 'cpp-lernapp'),
  oop: process.env.QUELLE_OOP ?? path.join(DOCS, 'Claude', 'C++', 'oop-lernen'),
  vokabeln: process.env.QUELLE_VOKABELN ?? path.join(DOCS, 'ZweitesGehirn', 'Vokabeln'),
  druck3d: process.env.QUELLE_3D ?? path.join(DOCS, 'Claude', '3d-druck-wissen'),
};
const OUT = path.resolve('src/content');
// Paketversionen: steigen automatisch, wenn sich der Inhalt ändert. Die App lädt dann die neue Version nach.
const VERSIONS_FILE = path.join(OUT, 'pack-versions.json');
const versions = fs.existsSync(VERSIONS_FILE) ? JSON.parse(fs.readFileSync(VERSIONS_FILE, 'utf8')) : {};
const warnungen = [];

// ---------------------------------------------------------------- Hilfsfunktionen

const ENT = { auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', mdash: '—', ndash: '–', nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", deg: '°', times: '×', hellip: '…', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‚', rsquo: '’', middot: '·', plusmn: '±', asymp: '≈', micro: 'µ', frac12: '½', frac14: '¼', le: '≤', ge: '≥', rarr: '→', larr: '←', harr: '↔', minus: '−', sup2: '²', sup3: '³', Oslash: 'Ø', oslash: 'ø', eacute: 'é', egrave: 'è', divide: '÷' };
function decode(s = '') {
  return String(s)
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-zA-Z0-9]+);/g, (m, n) => ENT[n] ?? (warnungen.push(`Unbekannte HTML-Entität ${m}`), m));
}
/** Text aus HTML-Schnipseln: <b>/<strong> → **fett**, <code> → `code`, Rest entfernen. */
function htmlText(s = '') {
  return decode(
    String(s)
      .replace(/<\/?(b|strong)>/gi, '**')
      .replace(/<\/?(i|em)>/gi, '*')
      .replace(/<\/?code>/gi, '`')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  ).trim();
}
const slug = (s) =>
  String(s)
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
/** Drei Ablenker aus einer Liste – deterministisch, ohne die richtige Antwort. */
function distractors(pool, right, seed, n = 3) {
  const rnd = seeded(seed);
  const rest = [...new Set(pool.filter((x) => x && x !== right))];
  const out = [];
  while (out.length < n && rest.length) out.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
  return out;
}
/** Antwort an eine pseudozufällige (aber stabile) Position mischen. */
function withAnswer(right, wrong, seed) {
  const pos = Math.floor(seeded(seed + '#pos')() * (wrong.length + 1));
  const options = [...wrong];
  options.splice(pos, 0, right);
  return { options, correct: [pos] };
}

/** Markdown der C++-App (Absätze, "- "-Listen) in Mindora-Blöcke. */
function mdBlocks(md) {
  const out = [];
  for (const para of String(md).replace(/\r/g, '').split(/\n\s*\n/)) {
    const lines = para.split('\n').filter((l) => l.trim());
    if (!lines.length) continue;
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) out.push({ type: 'list', items: lines.map((l) => l.replace(/^\s*[-*]\s+/, '')) });
    else {
      // gemischter Absatz: Text vor einer Liste
      const firstList = lines.findIndex((l) => /^\s*[-*]\s+/.test(l));
      if (firstList > 0 && lines.slice(firstList).every((l) => /^\s*[-*]\s+/.test(l))) {
        out.push({ type: 'text', text: lines.slice(0, firstList).join(' ') });
        out.push({ type: 'list', items: lines.slice(firstList).map((l) => l.replace(/^\s*[-*]\s+/, '')) });
      } else out.push({ type: 'text', text: lines.join(' ') });
    }
  }
  return out;
}

class Pack {
  constructor(id, subject) {
    this.id = id;
    this.subject = subject;
    this.nodes = [];
    this.questions = [];
    this.cards = [];
    this.exercises = [];
    this.order = new Map();
  }
  node(id, title, parentId = null, blocks = [], description) {
    const o = (this.order.get(parentId ?? '') ?? 0) + 1;
    this.order.set(parentId ?? '', o);
    const b = blocks.map((x, i) => ({ ...x, id: `${id}-b${i}` }));
    this.nodes.push({ id, subjectId: this.subject.id, parentId, title, order: o, blocks: b, description, packId: this.id });
    return id;
  }
  q(nodeId, q) {
    const n = this.questions.filter((x) => x.nodeId === nodeId).length + 1;
    this.questions.push({ difficulty: 1, explanation: '', ...q, id: q.id ?? `${nodeId}-q${n}`, nodeId });
  }
  card(nodeId, front, back, id) {
    const n = this.cards.filter((x) => x.nodeId === nodeId).length + 1;
    this.cards.push({ id: id ?? `${nodeId}-c${n}`, nodeId, front, back });
  }
  write(file) {
    const inhalt = { subject: this.subject, nodes: this.nodes, questions: this.questions, cards: this.cards, exercises: this.exercises };
    const hash = crypto.createHash('sha1').update(JSON.stringify(inhalt)).digest('hex').slice(0, 12);
    const alt = versions[this.id] ?? { version: 1, hash };
    const version = alt.hash === hash ? alt.version : alt.version + 1;
    versions[this.id] = { version, hash };
    fs.writeFileSync(VERSIONS_FILE, JSON.stringify(versions, null, 2) + '\n');
    const data = { id: this.id, version, subject: this.subject, nodes: this.nodes, questions: this.questions, cards: this.cards, exercises: this.exercises };
    const ts = `// AUTOMATISCH ERZEUGT von scripts/import-apps.mjs – nicht von Hand ändern, sondern das Skript erneut ausführen.\nimport type { ContentPack } from '../lib/types';\n\nconst pack: ContentPack = ${JSON.stringify(data)};\n\nexport default pack;\n`;
    fs.writeFileSync(path.join(OUT, file), ts);
    console.log(`${file}: ${this.nodes.length} Kapitel, ${this.questions.length} Fragen, ${this.cards.length} Karten, ${this.exercises.length} Aufgaben (${Math.round(ts.length / 1024)} KB, Version ${version}${version !== alt.version ? ' – neu' : ''})`);
  }
}

function runScripts(files, ctx) {
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
  return ctx;
}

// ---------------------------------------------------------------- C++-Lernapp

function importCpp() {
  const dir = path.join(QUELLEN.cpp, 'js', 'data');
  const ctx = runScripts(['curriculum-1.js', 'curriculum-2.js', 'curriculum-3.js', 'exercises.js', 'games-data.js', 'reference.js'].map((f) => path.join(dir, f)), { window: {} });
  const W = ctx.window;
  const p = new Pack('cpp', { id: 'subj-cpp', name: 'C++', icon: 'code', color: '#22c5e0', description: 'Vom ersten Programm bis zu Templates, Exceptions und Lambdas', lang: 'de-DE' });
  const TONE = { tip: 'tipp', warn: 'achtung', info: 'info' };

  W.CURRICULUM.forEach((ch, ci) => {
    const chId = p.node(`cpp-${ch.id}`, ch.title, null, [{ type: 'text', text: ch.subtitle ?? '' }].filter((b) => b.text), ch.subtitle);
    const diff = ci < 3 ? 1 : ci < 7 ? 2 : 3;
    for (const l of ch.lessons) {
      const blocks = [];
      for (const b of l.blocks) {
        if (b.type === 'text') blocks.push(...mdBlocks(b.md));
        else if (b.type === 'code') blocks.push({ type: 'code', lang: b.lang ?? 'cpp', code: b.code, caption: b.caption });
        else if (TONE[b.type]) blocks.push({ type: 'callout', tone: TONE[b.type], text: String(b.md).replace(/\n\s*[-*]\s+/g, '\n• ') });
        else warnungen.push(`C++: unbekannter Blocktyp ${b.type} in ${l.id}`);
      }
      if (l.summary) blocks.push({ type: 'summary', items: [l.summary] });
      const lid = p.node(`cpp-${l.id}`, l.title, chId, blocks, l.summary);
      for (const q of l.quiz ?? []) {
        p.q(lid, { type: 'single', prompt: q.q, code: q.code, lang: 'cpp', options: q.options, correct: [q.answer], explanation: q.why ?? '', difficulty: diff });
      }
    }
  });

  // Programmieraufgaben mit Musterlösung → Selbstvergleich
  for (const e of W.EXERCISES) {
    const nodeId = `cpp-${e.chapter}`;
    if (!p.nodes.some((n) => n.id === nodeId)) warnungen.push(`C++: Aufgabe ${e.id} gehört zu unbekanntem Kapitel ${e.chapter}`);
    p.exercises.push({
      id: `cpp-aufgabe-${e.id}`, nodeId, title: e.title, prompt: e.prompt, mode: 'self', answer: '', hints: e.hint ? [e.hint] : [], solution: [],
      solutionCode: e.solution, lang: 'cpp', explain: e.explain, difficulty: Math.min(3, Math.max(1, e.level ?? 1)),
    });
  }

  // Training: die früheren Minispiele als Fragen im Fahrschul-Stil
  const tr = p.node('cpp-training', 'Training', null, [
    { type: 'text', text: 'Kurze Übungsrunden quer durch den Stoff – früher die Minispiele der C++-Lernapp. Jede Runde läuft wie ein Quiz mit Fehlerkiste.' },
  ]);
  const out = p.node('cpp-training-ausgabe', 'Was gibt der Code aus?', tr, [{ type: 'text', text: 'Lies den Code und sag voraus, was auf der Konsole erscheint.' }]);
  W.GAME_OUTPUT.forEach((g) => p.q(out, { type: 'single', prompt: 'Was gibt dieser Code aus?', code: g.code, lang: 'cpp', options: g.options, correct: [g.answer], explanation: g.why ?? '', difficulty: 2 }));
  const bugs = p.node('cpp-training-fehler', 'Fehler finden', tr, [{ type: 'text', text: 'In jedem Codestück steckt genau ein Fehler. Tippe die fehlerhafte Zeile an.' }]);
  W.GAME_BUGS.forEach((g) => p.q(bugs, { type: 'line', prompt: 'In welcher Zeile steckt der Fehler?', lines: g.lines, lang: 'cpp', correct: [g.bug], explanation: g.why ?? '', difficulty: 2 }));
  const puz = p.node('cpp-training-puzzle', 'Code-Puzzle', tr, [{ type: 'text', text: 'Die Zeilen eines kleinen Programms sind durcheinander. Bring sie in die richtige Reihenfolge.' }]);
  W.GAME_PUZZLES.forEach((g) => p.q(puz, { type: 'order', prompt: `Bring die Zeilen in die richtige Reihenfolge: ${g.task}`, lines: g.lines, lang: 'cpp', explanation: 'So sieht das fertige Programm aus.', difficulty: 2 }));
  const tok = p.node('cpp-training-typen', 'Begriffe zuordnen', tr, [{ type: 'text', text: 'Ist es ein Schlüsselwort, ein Datentyp, ein Operator oder ein Literal?' }]);
  const cats = W.GAME_TOKENS.categories;
  W.GAME_TOKENS.items.forEach((t) => p.q(tok, { type: 'single', prompt: `Wozu gehört \`${t.token}\`?`, options: cats, correct: [t.cat], explanation: `\`${t.token}\` ist ein ${cats[t.cat]}.`, difficulty: 1 }));

  // Spickzettel
  const ref = [{ type: 'text', text: 'Die wichtigste Syntax zum schnellen Nachschlagen.' }];
  for (const g of W.REFERENCE) {
    ref.push({ type: 'heading', text: `${g.icon ?? ''} ${g.title}`.trim() });
    for (const e of g.entries) ref.push({ type: 'code', lang: 'cpp', code: e.code, caption: e.label });
  }
  p.node('cpp-spickzettel', 'Spickzettel', null, ref, 'Syntax zum Nachschlagen');
  p.write('pack-cpp.ts');
}

// ---------------------------------------------------------------- OOP-Lernseite

function importOop() {
  const dir = path.join(QUELLEN.oop, 'src');
  const ctx = { CH: [], String };
  ctx.K = (o) => ctx.CH.push(o);
  runScripts(['d1.js', 'd2.js', 'd3.js', 'd4.js'].map((f) => path.join(dir, f)), ctx);
  const p = new Pack('oop', { id: 'subj-oop', name: 'OOP', icon: 'layers', color: '#c06cff', description: 'Objektorientierte Programmierung: Klassen, Beziehungen, Vererbung, UML, Datenstrukturen', lang: 'de-DE' });
  const GRUPPEN = [
    ['Grundlagen', ['Wiederholung TG 11', 'Pointer']],
    ['Entwurf & UML', ['Objektorientiertes Entwerfen', 'Entwerfen von Klassen', 'drei schichten architektur', 'Sequenzdiagramm', 'Zustandsdiagramme']],
    ['Klassen & Objekte', ['Objekt erzuegen', 'Konstruktor', 'Überladen', 'Klassenattribute', 'Read-only-Attribute']],
    ['Beziehungen zwischen Klassen', ['Aggregation', 'Komposition', 'Bidirektionale Beziehung', 'übungsaufgabe Bi', 'Multiobjekte']],
    ['Vererbung & Polymorphie', ['Vererbung', 'Übungsaufgaben zur Vererbung', 'Überschreiben', 'Polymorphie', 'Abstrakte Klassen', 'Übungsaufgaben abstrakte Klassen', 'Interfaces']],
    ['Datenstrukturen', ['Verkettete Listen', 'Stapel', 'Warteschlange', 'Bäume']],
    ['Nachschlagen', ['Formelsammlung und UML-Editor']],
  ];
  const gruppeVon = new Map(GRUPPEN.flatMap(([g, list]) => list.map((o) => [o, g])));
  const gruppenIds = new Map(GRUPPEN.map(([g]) => [g, p.node(`oop-${slug(g)}`, g)]));
  ctx.CH.forEach((c, ci) => {
    const g = gruppeVon.get(c.ordner);
    if (!g) warnungen.push(`OOP: Kapitel „${c.ordner}“ keiner Gruppe zugeordnet`);
    const parent = gruppenIds.get(g ?? 'Nachschlagen');
    const blocks = [];
    blocks.push({ type: 'text', text: (c.s ?? []).join('\n') });
    if (c.code) blocks.push({ type: 'code', lang: 'cpp', code: c.code });
    const id = p.node(`oop-${c.id}`, c.sub || c.t, parent, blocks, c.t);
    for (const [front, back] of c.c ?? []) p.card(id, front, back);
    (c.q ?? []).forEach(([prompt, options, why]) => p.q(id, { type: 'single', prompt, options, correct: [0], explanation: why ?? '', difficulty: ci < 10 ? 1 : 2 }));
  });
  p.write('pack-oop.ts');
}

// ---------------------------------------------------------------- Vokabeln (Vault)

function parseTable(lines) {
  const rows = lines.filter((l) => l.trim().startsWith('|'));
  if (rows.length < 2) return null;
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const head = cells(rows[0]);
  return { head, rows: rows.slice(2).map(cells) };
}

function importVokabeln() {
  const p = new Pack('vokabeln', { id: 'subj-vokabeln', name: 'Vokabeln', icon: 'languages', color: '#ffcc4d', description: 'Englisch und Spanisch aus dem Schulbuch – aus deinem Vault', lang: 'de-DE' });
  const offen = [];
  for (const [sprache, flagge] of [['Englisch', '🇬🇧'], ['Spanisch', '🇪🇸']]) {
    const dir = path.join(QUELLEN.vokabeln, sprache);
    if (!fs.existsSync(dir)) continue;
    const langId = p.node(`vok-${slug(sprache)}`, sprache, null, [{ type: 'text', text: `Vokabellisten ${sprache} aus dem Schulbuch. Neue Listen kommen über den Vault hinzu.` }]);
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r/g, '');
      const fm = raw.match(/^---\n([\s\S]*?)\n---/);
      const quelle = fm?.[1].match(/quelle:\s*(.*)/)?.[1]?.trim();
      const body = fm ? raw.slice(fm[0].length) : raw;
      const title = body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? file.replace(/\.md$/, '');
      const listId = `vok-${slug(title)}`;
      // Abschnitte: Text vor der ersten Tabelle + "## …"-Abschnitte
      const parts = body.split(/^##\s+/m);
      const sections = [{ name: null, text: parts[0] }, ...parts.slice(1).map((s) => ({ name: s.split('\n')[0].trim(), text: s.split('\n').slice(1).join('\n') }))];
      const words = [];
      const synonyme = [];
      for (const sec of sections) {
        if (sec.name && /^Offene Fragen/i.test(sec.name)) continue;
        if (sec.name && /^Synonyme/i.test(sec.name)) {
          for (const m of sec.text.matchAll(/\*\*(.+?)\*\*\s*=\s*\*\*(.+?)\*\*/g)) synonyme.push([m[1].trim(), m[2].trim()]);
          continue;
        }
        const t = parseTable(sec.text.split('\n'));
        if (!t) continue;
        const col = (name) => t.head.findIndex((h) => h.toLowerCase() === name.toLowerCase());
        const iWort = col(sprache), iDe = col('Deutsch'), iEn = sprache === 'Spanisch' ? col('Englisch') : -1, iGeg = col('Gegenteil'), iHin = col('Hinweis');
        for (const r of t.rows) {
          const wort = r[iWort] ?? '';
          if (!wort) continue;
          if (wort.includes('⚠️')) {
            offen.push(`${title}: ${wort.replace('⚠️', '').trim()} (${r[iHin] || 'offene Frage im Vault'})`);
            continue;
          }
          words.push({ abschnitt: sec.name, wort, de: r[iDe] ?? '', en: iEn >= 0 ? r[iEn] ?? '' : '', gegenteil: iGeg >= 0 ? r[iGeg] ?? '' : '', hinweis: iHin >= 0 ? r[iHin] ?? '' : '' });
        }
      }
      // Lektion: Liste der Wörter nach Abschnitten
      const blocks = [{ type: 'text', text: `${words.length} Wörter${quelle ? ` · Quelle: ${quelle}` : ''}.` }];
      let cur = undefined;
      let items = [];
      const flush = () => {
        if (items.length) blocks.push({ type: 'list', items });
        items = [];
      };
      for (const w of words) {
        if (w.abschnitt !== cur) {
          flush();
          cur = w.abschnitt;
          if (cur) blocks.push({ type: 'heading', text: cur });
        }
        const extra = [w.en && `🇬🇧 ${w.en}`, w.gegenteil && `⇔ ${w.gegenteil}`, w.hinweis && w.hinweis.replace(/\*/g, '')].filter(Boolean).join(' · ');
        items.push(`**${w.wort}** – ${w.de}${extra ? ` (${extra})` : ''}`);
      }
      flush();
      if (synonyme.length) blocks.push({ type: 'callout', tone: 'info', title: 'Synonyme', text: synonyme.map(([a, b]) => `${a} = ${b}`).join('\n') });
      const nodeId = p.node(listId, title, langId, blocks, quelle);
      // Karten: beide Richtungen, ganze Zeile; Zusatzkarten für Gegenteil und Synonym
      const alleDe = words.map((w) => w.de);
      // IDs aus dem Wort selbst: Kommen Wörter dazu (auch mittendrin, z. B. eine geklärte offene Frage), bleibt der Lernstand der anderen erhalten.
      const vergeben = new Map();
      words.forEach((w) => {
        const basis = `${listId}-${slug(w.wort) || 'wort'}`;
        const n = (vergeben.get(basis) ?? 0) + 1;
        vergeben.set(basis, n);
        const z = n === 1 ? basis : `${basis}-${n}`;
        const zusatz = [w.en && `🇬🇧 ${w.en}`, w.hinweis && w.hinweis.replace(/\*/g, '')].filter(Boolean).join(' · ');
        p.card(nodeId, `${flagge} ${w.wort}`, `🇩🇪 ${w.de}${zusatz ? `\n${zusatz}` : ''}`, `${z}-hin`);
        p.card(nodeId, `🇩🇪 ${w.de}`, `${flagge} ${w.wort}`, `${z}-rueck`);
        if (w.gegenteil) p.card(nodeId, `⇔ Gegenteil von ${w.wort}?`, w.gegenteil, `${z}-gegen`);
        if (w.en) p.card(nodeId, `🇬🇧 Englisch für ${w.wort}?`, w.en, `${z}-englisch`);
        // Fragen: Auswahl (Fremdsprache → Deutsch) und Schreiben (Deutsch → Fremdsprache)
        const falsch = distractors(alleDe, w.de, z);
        if (falsch.length === 3) {
          const { options, correct } = withAnswer(w.de, falsch, z);
          p.q(nodeId, { id: `${z}-auswahl`, type: 'single', prompt: `Was bedeutet ${flagge} **${w.wort}**?`, options, correct, explanation: `${w.wort} – ${w.de}`, difficulty: 1 });
        }
        p.q(nodeId, { id: `${z}-schreiben`, type: 'input', answerMode: 'vokabel', prompt: `Übersetze ins ${sprache === 'Englisch' ? 'Englische' : 'Spanische'}: 🇩🇪 „${w.de}“`, answers: [w.wort], explanation: `${w.de} – ${w.wort}`, difficulty: 2 });
      });
      synonyme.forEach(([a, b], k) => {
        const s = `${listId}-syn-${slug(a)}-${slug(b)}`;
        p.card(nodeId, `🟰 Anderes Wort für ${a}?`, b, `${s}-a`);
        p.card(nodeId, `🟰 Anderes Wort für ${b}?`, a, `${s}-b`);
      });
    }
  }
  if (offen.length) warnungen.push(...offen.map((o) => `Vokabeln: übersprungen, weil im Vault noch offen – ${o}`));
  p.write('pack-vokabeln.ts');
}

// ---------------------------------------------------------------- 3D-Druck Wissen

function importDruck() {
  const html = fs.readFileSync(path.join(QUELLEN.druck3d, 'index.html'), 'utf8');
  const files = html.match(/inhalte\/[a-z0-9_-]+\.js/gi).map((f) => path.join(QUELLEN.druck3d, f));
  const ctx = runScripts(files, { window: {} });
  const p = new Pack('druck3d', { id: 'subj-3d-druck', name: '3D-Druck', icon: 'printer', color: '#ff8a3d', description: 'Verbinden, Konstruieren, Toleranzen, Material, Fehlersuche – mit Zeichnungen', lang: 'de-DE' });
  for (const t of ctx.window.INHALTE) {
    const tSlug = slug(t.titel);
    const themeId = p.node(`d3-${tSlug}`, htmlText(t.titel), null, [{ type: 'text', text: htmlText(t.einleitung) }], htmlText(t.kurz));
    const gruppen = new Map();
    for (const g of t.gruppen ?? []) gruppen.set(g, p.node(`d3-${tSlug}-${slug(g)}`, htmlText(g), themeId));
    const namen = t.eintraege.map((e) => htmlText(e.name));
    for (const e of t.eintraege) {
      const name = htmlText(e.name);
      const parent = e.gruppe ? gruppen.get(e.gruppe) ?? (warnungen.push(`3D: Gruppe „${e.gruppe}“ fehlt in ${t.titel}`), themeId) : themeId;
      const blocks = [{ type: 'text', text: htmlText(e.kurz) + '.' }];
      if (e.bild) blocks.push({ type: 'svg', svg: e.bild, caption: htmlText(e.bildText) || undefined });
      const liste = (titel, arr) => {
        const items = (arr ?? []).map(htmlText).filter(Boolean);
        if (items.length) blocks.push({ type: 'heading', text: titel }, { type: 'list', items });
      };
      liste('Gut für', e.gut);
      liste('Weniger gut', e.schlecht);
      const schritte = (e.schritte ?? []).map(htmlText).filter(Boolean);
      if (schritte.length) blocks.push({ type: 'steps', title: 'So gehst du vor', items: schritte });
      const regeln = (e.regeln ?? []).map(htmlText).filter(Boolean);
      if (regeln.length) blocks.push({ type: 'callout', tone: 'merke', title: 'Faustregeln', text: regeln.map((r) => `• ${r}`).join('\n') });
      const id = p.node(`d3-${tSlug}-${slug(name)}`, name, parent, blocks, htmlText(e.kurz));
      // Karteikarten und eine Zuordnungsfrage – alles direkt aus dem Eintrag
      p.card(id, `Was ist „${name}“?`, htmlText(e.kurz));
      const gut = (e.gut ?? []).map(htmlText).filter(Boolean);
      if (gut.length) p.card(id, `Wofür eignet sich „${name}“?`, gut.map((g) => `• ${g}`).join('\n'));
      if (regeln.length) p.card(id, `Faustregeln: ${name}`, regeln.map((r) => `• ${r}`).join('\n'));
      const falsch = distractors(namen, name, id);
      if (falsch.length === 3) {
        const { options, correct } = withAnswer(name, falsch, id);
        p.q(id, { id: `${id}-q1`, type: 'single', prompt: `Welcher Begriff passt zu: „${htmlText(e.kurz)}“?`, options, correct, explanation: `${name}: ${htmlText(e.kurz)}.`, difficulty: 1 });
      }
    }
  }
  p.write('pack-3d-druck.ts');
}

// ---------------------------------------------------------------- Start

const nur = process.argv.slice(2);
const jobs = { cpp: importCpp, oop: importOop, vokabeln: importVokabeln, druck3d: importDruck };
for (const [name, fn] of Object.entries(jobs)) {
  if (nur.length && !nur.includes(name)) continue;
  if (!fs.existsSync(QUELLEN[name])) {
    console.warn(`Übersprungen: ${name} – Quellordner nicht gefunden (${QUELLEN[name]})`);
    continue;
  }
  fn();
}
if (warnungen.length) {
  console.log('\nHinweise:');
  for (const w of [...new Set(warnungen)]) console.log(' - ' + w);
}
