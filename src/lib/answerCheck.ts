// Auswertung von Antworten: Text (mit Tippfehler-Toleranz), Zahlen und mathematische Terme.
import { equivalent, equationHolds, stripLhs, tryCompile } from './mathExpr';
import type { Exercise, Question } from './types';

export interface CheckResult {
  ok: boolean;
  note?: string;
}

export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[„“"'`´.,;:!?()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length,
    n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/** Eine andere Ziffer ist nie ein Tippfehler: 116 117 ist nicht 116 116. */
function gleicheZiffern(a: string, b: string): boolean {
  return a.replace(/\D/g, '') === b.replace(/\D/g, '');
}

export function checkText(given: string, accepted: string[]): CheckResult {
  const g = normalizeText(given);
  if (!g) return { ok: false };
  for (const a of accepted) {
    if (normalizeText(a) === g) return { ok: true };
  }
  for (const a of accepted) {
    const n = normalizeText(a);
    const allowed = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0;
    if (allowed && gleicheZiffern(n, g) && levenshtein(n, g) <= allowed) return { ok: true, note: `Kleiner Tippfehler – richtig geschrieben: „${a}“` };
  }
  return { ok: false };
}

const FUELLWOERTER = new Set(['to', 'sth', 'sb', 'algo', 'alguien', 'etw', 'jdm', 'jdn', 'jds']);
const ARTIKEL = new Set(['el', 'la', 'los', 'las']);

/** Vokabel ohne Klammern wie (irr.) oder (of), ¡ ¿ und Endungen wie „, -a“ oder „/-a“. */
function ohneZusaetze(s: string): string {
  return normalizeText(s.replace(/\([^)]*\)/g, ' ').replace(/[¡¿]/g, ' ').replace(/(?:,\s*|\s*\/\s*|\s+)-[a-zäöüñ]+/gi, ' '));
}

function ohneFuellwoerter(s: string): string {
  return s
    .split(' ')
    .filter((w) => w && !FUELLWOERTER.has(w))
    .join(' ');
}

/** Vokabel ohne das, was beim Schreiben fehlen darf. Besteht sie nur aus Füllwörtern (algo), bleibt sie ganz. */
export function vokabelKern(s: string): string {
  const text = ohneZusaetze(s);
  return ohneFuellwoerter(text) || text;
}

// Ergänzung wie „algo“, „a alguien“, „con algo“, „a hacer algo“
const PLATZHALTER = '(?:algo|alguien|sth|sb)';
const ERGAENZUNG = `(?:(?:a|con|de|en|por|para|sobre|to|for|with|about|of|from|at|on|in) (?:hacer )?)?${PLATZHALTER}`;
const ERGAENZUNG_VORN = new RegExp(`^${ERGAENZUNG}(?=[ /]|$)`);
const ERGAENZUNG_HINTEN = new RegExp(`(?:^| )(${ERGAENZUNG})$`);
const PLATZHALTER_VORN = new RegExp(`^${PLATZHALTER}(?=[ /]|$)`);
const PLATZHALTER_HINTEN = new RegExp(`(?:^| )(${PLATZHALTER})$`);
const A_ALGUIEN_AM_ENDE = new RegExp(` a alguien(?: ${ERGAENZUNG})*$`);
/** Beginnt der Teil nach dem Schrägstrich so, ist er eine eigene ganze Form: „el invitado/la invitada“. */
const FORM_ANFANG = /^(?:el|la|los|las|un|una|unos|unas|to) [^ /]/;

/** Löst Schrägstriche auf: „en algo/alguien“ → „en algo“, „en alguien“; „el/la guía“ → „el guía“, „la guía“. */
function schraegstrichFormen(text: string): string[] {
  const i = text.indexOf('/');
  if (i < 0) return [text];
  const links = text.slice(0, i);
  const rechts = text.slice(i + 1);
  const wort = links.split(' ').pop()!;

  let l: string | undefined;
  let r: string | undefined;
  if (PLATZHALTER_VORN.test(rechts)) {
    l = links.match(PLATZHALTER_HINTEN)?.[1];
    r = rechts.match(PLATZHALTER_VORN)![0];
  } else if (ERGAENZUNG_VORN.test(rechts)) {
    l = links.match(ERGAENZUNG_HINTEN)?.[1];
    r = rechts.match(ERGAENZUNG_VORN)![0];
  }
  if (!l || !r) {
    if (FORM_ANFANG.test(links) && FORM_ANFANG.test(rechts)) return [links, ...schraegstrichFormen(rechts)];
    l = wort;
    r = rechts.match(/^[^ /]*/)![0];
    // „guapo/a“: nur eine Endung, kein eigenes Wort
    if (wort.length >= 3 && /^(?:a|o|as|os)$/.test(r)) return schraegstrichFormen(links + rechts.slice(r.length));
  }
  const davor = links.slice(0, links.length - l.length);
  const danach = rechts.slice(r.length);
  // Folgt ein weiterer Schrägstrich, gehört er zur selben Aufzählung: „a/b/c“
  if (danach.startsWith('/')) {
    const ende = danach.match(/^[^ ]*/)![0].length;
    return [...schraegstrichFormen(davor + l + danach.slice(ende)), ...schraegstrichFormen(davor + rechts)];
  }
  return [davor + l, davor + r].flatMap((v) => schraegstrichFormen(v + danach));
}

/** Alle Schreibweisen einer Lösung, die als richtig gelten (schon ohne Füllwörter). */
function vokabelFormen(loesung: string): string[] {
  const formen = [vokabelKern(loesung)];
  const text = ohneZusaetze(loesung).replace(/\s*\/\s*/g, '/').replace(/^\/+|\/+$/g, '');
  for (const v of schraegstrichFormen(text)) {
    formen.push(ohneFuellwoerter(v) || v);
    // „a alguien“ darf samt „a“ fehlen, am Ende auch mit allem, was daran hängt („con algo“, „a hacer algo“)
    const kurz = [v.replace(/ a alguien(?= |$)/, ''), v.replace(A_ALGUIEN_AM_ENDE, ''), v.replace(A_ALGUIEN_AM_ENDE, ' a alguien')];
    formen.push(...kurz.map(ohneFuellwoerter));
  }
  return [...new Set(formen.filter(Boolean))];
}

/**
 * Vokabel-Bewertung nach Max' Regeln: Füllwörter, Klammerzusätze, Akzente und Groß-/Kleinschreibung sind egal,
 * bei Schrägstrichen reicht eine der Formen, kleine Tippfehler werden verziehen.
 * Fehlt der spanische Artikel, zählt es noch nicht als richtig.
 */
export function checkVokabel(given: string, accepted: string[]): CheckResult {
  const g = vokabelKern(given);
  if (!g) return { ok: false };
  if (accepted.some((a) => normalizeText(a) === normalizeText(given))) return { ok: true };
  const loesungen = accepted.map((a) => ({ a, formen: vokabelFormen(a) }));
  const treffer = loesungen.find((l) => l.formen.includes(g));
  if (treffer) return { ok: true, note: `Richtig – im Buch steht: „${treffer.a}“` };
  for (const { a, formen } of loesungen) {
    for (const n of formen) {
      const ohneArtikel = n.split(' ').filter((w, i) => !(i === 0 && ARTIKEL.has(w))).join(' ');
      if (ohneArtikel !== n && (ohneArtikel === g || g.split(' ').slice(1).join(' ') === ohneArtikel))
        return { ok: false, note: `Fast – achte auf den Artikel: „${a}“` };
    }
    for (const n of formen) {
      const allowed = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0;
      if (allowed && gleicheZiffern(n, g) && levenshtein(n, g) <= allowed) return { ok: true, note: `Kleiner Tippfehler – richtig geschrieben: „${a}“` };
    }
  }
  return { ok: false };
}

// ---------- Zahlen und Rechnungen lesen ----------

interface Lesart {
  wert: number;
  /** Nachkommastellen, wenn hier nur eine Zahl steht (für gerundete Ergebnisse), sonst null. */
  stellen: number | null;
  /** So steht die Zahl da, mit Punkt als Komma: 43.36 */
  text?: string;
  /** „5 %“ als 0,05 gelesen */
  alsAnteil?: boolean;
  einheiten: string[];
  /** Enthält Plus oder Minus: Verschiedene Einheiten lassen sich dann nicht einfach verrechnen. */
  summe: boolean;
}

const RECHENWORT = /^(?:pi|π|sqrt|wurzel|ln|lg|log|exp|abs|betrag|(?:arc|a)?(?:sin|cos|tan))\d*$/i;
/** Kurze Wörter, die nach einer Zahl eine Einheit sind. Alles andere Kurze („2x“, „3ab“) ist wohl eine Variable. */
const KURZE_EINHEIT = /^(?:[kcdmµn]?m|[kmµ]?g|m?s|min|h|std|stk|d|t|[mc]?l|L|[kM]?Wh?|m?Ah?|[mk]?V|k?Nm?|[kM]?J|[kMG]?Hz|[kKMGT]?B|K|C|F|T|ct|EUR|USD|BTC|Ohm|[kM]?Ω|bar|h?Pa|mal)$/iu;
const WORT_ODER_EINHEIT = /(?:[€$°]|\p{L}[\p{L}\d²³]*)(?:[·/](?:[€$°]|\p{L}[\p{L}\d²³]*))*(?:\^-?\d)?\.?/gu;
const GROSSE_ZAHLEN = (
  [['Tsd|Tausend', 1e3], ['Mio|Million(?:en)?', 1e6], ['Mrd|Milliarden?', 1e9], ['Bio|Billion(?:en)?', 1e12]] as const
).map(([wort, faktor]) => [new RegExp(`(\\d[\\d.,]*)\\s*(?:${wort})(?!\\p{L})\\.?`, 'giu'), faktor] as const);

/** Was direkt hinter den Zahlen steht: „3 Stunden · 50 km/h“ → stund, km/h. Das Prozentzeichen zählt mit. */
function einheitenIn(t: string): string[] {
  const alle = [...t.matchAll(/\d\s*(%|(?:[€$°]|\p{L})[\p{L}/·]*)/gu)].map((m) => m[1]);
  return [...new Set(alle.filter((e) => !RECHENWORT.test(e)).map((e) => (/^(?:€|eur|euros?)$/i.test(e) ? '€' : e.length > 3 ? normalizeText(e).replace(/(?:en|er|[ens])$/, '') : e)))];
}

/** Entfernt Wörter und Einheiten: „1.100 € · 0,2“ → „1.100 · 0,2“. null = nicht sicher lesbar („2x“, „4 Rest 3“). */
function ohneWoerter(t: string): string | null {
  let klar = true;
  const o = t.replace(WORT_ODER_EINHEIT, (ganz, ab: number) => {
    const teile = ganz.replace(/(?:\^-?\d)?\.?$/, '').split(/(?=[·/])/);
    const rechnen = teile.filter((x) => RECHENWORT.test(x.replace(/^[·/]/, ''))).length;
    if (rechnen === teile.length) return ganz;
    if (rechnen) klar = false;
    teile.forEach((x, i) => {
      if (x.startsWith('/')) return; // „kWh/a“, „€/kg“
      const wort = x.replace(/^·/, '').replace(/[²³\d]+$/, '');
      const amZahl = i > 0 || /\d/.test(t[ab - 1] ?? '');
      if (/^\p{L}/u.test(wort) && (wort.length === 1 || (wort.length <= 3 && amZahl)) && !KURZE_EINHEIT.test(wort)) klar = false;
    });
    return ' ¤ ';
  });
  // zwei Zahlen ohne Rechenzeichen dazwischen
  if (!klar || /[\d)%]\s*¤[\s¤]*[\d(]/.test(o) || /[\d)]\s+\d/.test(o)) return null;
  return o.replace(/¤/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Alle sinnvollen Lesarten eines Stücks Rechnung, die übliche zuerst: „3.125“ ist 3125 oder 3,125.
 * Versteht Einheiten („12 m/s“), Prozent, „1 000“, „1,5 Mio.“ und Beschriftungen („Zinsen: …“).
 * Leer = nicht sicher lesbar. genau: gerundete Zwischenergebnisse mit ihrem ungerundeten Wert.
 */
function lesarten(stueck: string, genau?: Map<string, number>): Lesart[] {
  const t = stueck
    .replace(/[−–]/g, '-')
    .replace(/(\d),[-—]+(?!\d)/g, '$1') // 20,- €
    .replace(/(\d)[\s'’](?=\d{3}(?!\d))/g, '$1')
    .replace(/(^|[^\d.,])(\d+)\s+(\d+)\/(\d+)(?![\d.,])/g, '$1($2+$3/$4)') // 2 1/2
    .replace(/(\d)\s*(?:x|mal)\s*(?=\d)/gi, '$1*')
    .replace(/\s*Prozent(?!\p{L})/giu, '%')
    .replace(/%\s*(?:von|vom|aus)(?!\p{L})/giu, '%*')
    .replace(/(\d)-(?=\p{L})/gu, '$1 '); // 2,5-mal
  const beschriftung = t.match(/^\s*(?:\p{L}[^:]*[^\s:]|\p{L}):\s+(?=\S)/u)?.[0];
  const fassungen = beschriftung ? [t.slice(beschriftung.length), ...(/\d/.test(beschriftung) ? [t] : [])] : [t];
  if (/^\s*-\s+\d/.test(t)) fassungen.push(t.replace('-', '')); // Strich als Aufzählung
  for (const f of [...fassungen]) {
    const gross = GROSSE_ZAHLEN.reduce((s, [re, faktor]) => s.replace(re, `($1*${faktor})`), f);
    if (gross !== f) fassungen.push(gross);
  }

  const out: Lesart[] = [];
  let einheiten: string[] = [];
  let summe = false;
  const dazu = (l: Omit<Lesart, 'einheiten' | 'summe'>) => {
    if (Number.isFinite(l.wert) && !out.some((x) => x.wert === l.wert && x.stellen === l.stellen)) out.push({ ...l, einheiten, summe });
  };
  const rechne = (ausdruck: string): number => {
    const c = tryCompile(ausdruck);
    if (!c || c.vars.length) return NaN;
    try {
      return c.fn();
    } catch {
      return NaN;
    }
  };
  for (const f of fassungen) {
    const o = ohneWoerter(f);
    if (!o || !/[\dπ]|pi/i.test(o)) continue;
    einheiten = einheitenIn(f);
    summe = /[^\s*/:·(^]\s*[+-]/.test(o);
    const tausender = o.replace(/(?<![\d.,])[1-9]\d{0,2}(?:\.\d{3})+(?![\d.])/g, (z) => z.replace(/\./g, ''));
    for (const variante of new Set([tausender, o])) {
      const v = variante.replace(/(\d),(\d)/g, '$1.$2');
      if (/\d\.\d+\.\d|\d\.\d+,/.test(v)) continue; // weder Zahl noch Tausenderpunkte
      const zahl = v.match(/^([+-]?\d+(?:\.(\d+))?)\s*(%?)$/);
      if (zahl) {
        const [, text, komma = '', prozent] = zahl;
        dazu({ wert: Number(text), stellen: komma.length, text });
        if (prozent) dazu({ wert: Number(text) / 100, stellen: komma.length + 2, alsAnteil: true });
        continue;
      }
      if (v.includes('%') && /[\d)%]\s*[+-]/.test(v)) continue; // „100 + 5 %“ meint jeder anders
      const ausdruck = v.replace(/(\d+(?:\.\d+)?)\s*%/g, '($1/100)');
      const gross = ausdruck.match(/^\((\d+(?:\.(\d+))?)\*(1(?:000)+)\)$/);
      dazu({ wert: rechne(ausdruck), stellen: gross ? (gross[2]?.length ?? 0) - (gross[3].length - 1) : null });
      const genauer = genau?.size ? ausdruck.replace(/\d+(?:\.\d+)?/g, (z) => genau.get(z)?.toFixed(12) ?? z) : ausdruck;
      if (genauer !== ausdruck) dazu({ wert: rechne(genauer), stellen: null });
    }
  }
  return out;
}

/** Eingegebene Zahl, alle Lesarten. Steht eine ganze Rechnung da, zählt ihr Ergebnis: „900 − 190 = 710“. */
export function parseNumbers(s: string): number[] {
  if (/^\s*[+-]?\d+(?:[.,]\d+)?e[+-]?\d+\s*$/i.test(s)) return [Number(s.trim().replace(',', '.'))]; // Taschenrechner: 1,5E9
  const ergebnis = s.split(/[=≈~]/).filter((x) => x.trim()).pop() ?? '';
  return lesarten(ergebnis.replace(/,\s[\s\S]*$/, '').replace(/^\s*[€$]/, '')).filter((l) => !l.alsAnteil).map((l) => l.wert);
}

export function parseNumber(s: string): number | null {
  return parseNumbers(s)[0] ?? null;
}

export function checkNumber(given: string, accepted: string[], tolerance = 0.01): CheckResult {
  const gelesen = parseNumbers(given);
  if (!gelesen.length) return { ok: false, note: 'Bitte eine Zahl eingeben.' };
  for (const a of accepted) {
    const v = parseNumber(a);
    if (v === null) continue;
    const tol = Math.max(tolerance, Math.abs(v) * 1e-9);
    if (gelesen.some((g) => Math.abs(g - v) <= tol)) return { ok: true };
  }
  return { ok: false };
}

export function checkExpr(given: string, accepted: string[]): CheckResult {
  if (!tryCompile(stripLhs(given))) return { ok: false, note: 'Der Term konnte nicht gelesen werden. Beispiel: 3x^2 + 2x' };
  for (const a of accepted) if (equivalent(given, a)) return { ok: true };
  return { ok: false };
}

/** Gibt zurück, ob die Antwort auf eine Frage richtig ist. */
export function gradeQuestion(q: Question, answer: any): CheckResult {
  switch (q.type) {
    case 'single':
    case 'truefalse':
      return { ok: typeof answer === 'number' && (q.correct ?? []).includes(answer) };
    case 'multi': {
      const sel = new Set<number>(Array.isArray(answer) ? answer : []);
      const cor = new Set(q.correct ?? []);
      return { ok: sel.size === cor.size && [...sel].every((i) => cor.has(i)) };
    }
    case 'line':
      return { ok: typeof answer === 'number' && (q.correct ?? []).includes(answer) };
    case 'order': {
      // Antwort = Liste der Original-Zeilenindizes in der gewählten Reihenfolge.
      // Verglichen wird der Text, damit gleiche Zeilen (z. B. "{") austauschbar sind.
      const lines = q.lines ?? [];
      const given: number[] = Array.isArray(answer) ? answer : [];
      if (given.length !== lines.length) return { ok: false };
      return { ok: given.every((li, k) => (lines[li] ?? '').trim() === (lines[k] ?? '').trim()) };
    }
    case 'input': {
      const given = String(answer ?? '');
      const accepted = q.answers ?? [];
      if (q.answerMode === 'number') return checkNumber(given, accepted, q.tolerance ?? 0.01);
      if (q.answerMode === 'expr') return checkExpr(given, accepted);
      if (q.answerMode === 'vokabel') return checkVokabel(given, accepted);
      return checkText(given, accepted);
    }
  }
}

/** „116116“ ist nur eine andere Schreibweise von „116 116“, „Versmaß“ dagegen ein anderes Wort für „Metrum“. */
function nurAndersGeschrieben(a: string, b: string): boolean {
  const [x, y] = [a, b].map((t) => t.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
  const steckt = (k: string[], g: string[]) => g.join('').includes(k.join('')) || k.every((w) => g.includes(w));
  return steckt(x, y) || steckt(y, x);
}

export function correctAnswerText(q: Question): string {
  if (q.type === 'input') return (q.answers ?? []).filter((a, i, alle) => !alle.slice(0, i).some((b) => nurAndersGeschrieben(a, b))).join(' / ');
  const tick = q.lang === 'text' ? '' : '`';
  if (q.type === 'line') {
    const n = (q.correct ?? [])[0] ?? 0;
    return `Zeile ${n + 1}: ${tick}${(q.lines ?? [])[n]?.trim() ?? ''}${tick}`;
  }
  if (q.type === 'order') return (q.lines ?? []).map((l, i) => `${i + 1}. ${tick}${l.trim()}${tick}`).join('\n');
  if (q.type === 'truefalse') return (q.correct ?? [])[0] === 1 ? 'Richtig' : 'Falsch';
  return (q.correct ?? []).map((i) => q.options?.[i]).filter(Boolean).join(' · ');
}

// ---------- Übungsaufgaben mit Rechenweg ----------

export function checkExercise(ex: Exercise, given: string): CheckResult {
  const v = ex.variable || 'x';
  switch (ex.mode) {
    case 'number':
      return checkNumber(given, [ex.answer], ex.tolerance ?? 0.01);
    case 'expr':
      return checkExpr(given, [ex.answer]);
    case 'text':
      return checkText(given, ex.answer.split('|'));
    case 'self':
      return { ok: false, note: 'Vergleiche deine Lösung mit der Musterlösung und bewerte dich selbst.' };
    case 'equation': {
      // Lösung wie "x = 3" oder mehrere "x = 2; x = -2"
      const expected = ex.answer
        .split(/[;|]/)
        .map((p) => parseNumber(stripLhs(p)))
        .filter((n): n is number => n !== null)
        .sort((a, b) => a - b);
      const got = given
        .split(/[;|]|\boder\b|\bund\b/)
        .map((p) => parseNumber(stripLhs(p)))
        .filter((n): n is number => n !== null)
        .sort((a, b) => a - b);
      if (!got.length) return { ok: false, note: `Gib die Lösung an, z. B. „${v} = 3“.` };
      const ok = got.length === expected.length && got.every((g, i) => Math.abs(g - expected[i]) <= (ex.tolerance ?? 0.01));
      return { ok, note: !ok && got.length !== expected.length ? `Es gibt ${expected.length} Lösung(en).` : undefined };
    }
  }
}

export type StepStatus = 'ok' | 'wrong' | 'unknown';

/** Passen zwei Seiten einer Rechnung zusammen? Richtig gerundete Ergebnisse zählen, knapp daneben bleibt offen. */
function vergleiche(links: Lesart[], rechts: Lesart[], etwa: boolean, genau: Map<string, number>): StepStatus {
  let offen = false;
  for (const l of links) {
    for (const r of rechts) {
      // „2 h = 120 min“, „100 % = 250 €“ und „1 € + 5 ct“ lassen sich nicht einfach nachrechnen
      const gemischt = new Set([...l.einheiten, ...r.einheiten].filter((e) => e !== '%')).size > 1;
      const nurZahlen = l.stellen !== null && r.stellen !== null;
      if (gemischt && (nurZahlen || l.summe || r.summe)) return 'unknown';
      if (gemischt || (nurZahlen && l.einheiten.includes('%') !== r.einheiten.includes('%'))) offen = true;
      const abstand = Math.abs(l.wert - r.wert);
      const groesse = Math.max(Math.abs(l.wert), Math.abs(r.wert));
      if (abstand <= 1e-9 * Math.max(1, groesse)) return 'ok';
      for (const [zahl, anderes] of [[r, l], [l, r]]) {
        if (zahl.stellen === null) continue;
        const einheit = 10 ** -zahl.stellen;
        if (abstand <= 0.5 * einheit * (1 + 1e-9) && (zahl.stellen > 0 || etwa)) {
          if (zahl.text) genau.set(zahl.text, anderes.wert);
          return 'ok';
        }
        // auf- oder abgerundet, z. B. auf ganze Kisten
        const gehtAuf = Math.abs(anderes.wert / einheit - Math.round(anderes.wert / einheit)) < 1e-6;
        if (!gehtAuf && abstand < einheit) offen = true;
      }
      if (etwa && abstand <= 0.05 * groesse) offen = true;
    }
  }
  return offen ? 'unknown' : 'wrong';
}

/** Rechnet Zeilen wie „Zinsen: 1.000 € · 0,02 = 20 €“ nach. Beginnt eine Zeile mit „=“, setzt sie die davor fort. */
function pruefeRechnungen(ex: Exercise, lines: string[]): StepStatus[] {
  const genau = new Map<string, number>();
  const letzteZeile = lines.reduce((k, l, i) => (l.trim() ? i : k), -1);
  const loesung = parseNumber(ex.answer);
  let davor: Lesart[] = [];
  return lines.map((raw, idx) => {
    const zeile = raw.replace(/^[\s•→⇒⇔*]+/, '').replace(/^(?:\d{1,2}[.)]|\p{L}\))\s+/u, ''); // „1. …“, „a) …“
    if (!zeile.trim()) return 'unknown';
    const ergebnisse: StepStatus[] = [];
    let ende: Lesart[] = [];
    zeile.split(/;|,\s/).forEach((satz, n) => {
      const teile = satz.split(/([=≈])/);
      let links = n === 0 && !teile[0].trim() ? davor : lesarten(teile[0], genau);
      for (let i = 1; i < teile.length; i += 2) {
        const rechts = lesarten(teile[i + 1], genau);
        if (links.length && rechts.length) ergebnisse.push(vergleiche(links, rechts, teile[i] === '≈', genau));
        links = rechts;
      }
      if (n === 0 || teile.length > 1) ende = links;
    });
    davor = ende;
    if (ergebnisse.includes('wrong')) return 'wrong';
    if (ergebnisse.length) return ergebnisse.every((e) => e === 'ok') ? 'ok' : 'unknown';
    // letzte Zeile ohne Rechnung: „Zusammen: 130 Euro“
    const passt = idx === letzteZeile && loesung !== null && ende.some((l) => Math.abs(l.wert - loesung) <= Math.max(ex.tolerance ?? 0.01, Math.abs(loesung) * 1e-9));
    return passt ? 'ok' : 'unknown';
  });
}

/**
 * Prüft einen Rechenweg Zeile für Zeile.
 * - expr: jede Zeile muss gleichwertig zur Lösung sein (Umformungen ohne Fehler)
 * - equation: jede Zeile muss von der Lösung erfüllt werden
 * - number: jede Rechnung wird nachgerechnet; was nicht sicher lesbar ist, bleibt „unknown“
 */
export function checkSteps(ex: Exercise, lines: string[]): StepStatus[] {
  if (ex.mode === 'number') return pruefeRechnungen(ex, lines);
  const v = ex.variable || 'x';
  return lines.map((raw) => {
    const line = raw.replace(/^[\s•→⇒⇔]+/, '').trim();
    if (!line) return 'unknown';
    if (ex.mode === 'expr') {
      const rhs = stripLhs(line);
      if (!tryCompile(rhs)) return 'unknown';
      return equivalent(rhs, ex.answer) ? 'ok' : 'wrong';
    }
    if (ex.mode === 'equation') {
      const sols = ex.answer
        .split(/[;|]/)
        .map((p) => parseNumber(stripLhs(p)))
        .filter((n): n is number => n !== null);
      if (!line.includes('=') || !sols.length) return 'unknown';
      // „2x + 4 = 10  | -4“: Was hinter dem Strich steht, ist nur die Ansage der Umformung
      const [vor, hinter = ''] = line.split(/=(.*)/);
      const gleichung = (hinter.split('|').length - 1) % 2 ? `${vor}=${hinter.slice(0, hinter.lastIndexOf('|'))}` : line;
      const res = sols.map((s) => equationHolds(gleichung, { [v]: s }));
      if (res.some((r) => r === null)) return 'unknown';
      return res.some((r) => r) ? 'ok' : 'wrong';
    }
    return 'unknown';
  });
}
