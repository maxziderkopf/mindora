// Auswertung von Antworten: Text (mit Tippfehler-Toleranz), Zahlen und mathematische Terme.
import { equivalent, evaluate, equationHolds, stripLhs, tryCompile } from './mathExpr';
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

export function checkText(given: string, accepted: string[]): CheckResult {
  const g = normalizeText(given);
  if (!g) return { ok: false };
  for (const a of accepted) {
    if (normalizeText(a) === g) return { ok: true };
  }
  for (const a of accepted) {
    const n = normalizeText(a);
    const allowed = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0;
    if (allowed && levenshtein(n, g) <= allowed) return { ok: true, note: `Kleiner Tippfehler – richtig geschrieben: „${a}“` };
  }
  return { ok: false };
}

const FUELLWOERTER = new Set(['to', 'sth', 'sb', 'algo', 'alguien', 'etw', 'jdm', 'jdn', 'jds']);
const ARTIKEL = new Set(['el', 'la', 'los', 'las']);

/** Vokabel ohne das, was beim Schreiben fehlen darf: Klammern wie (irr.) oder (of), Füllwörter, ¡ ¿, Endungen wie „, -a“. */
export function vokabelKern(s: string): string {
  return normalizeText(s.replace(/\([^)]*\)/g, ' ').replace(/[¡¿]/g, ' ').replace(/(?:,\s*|\s+)-[a-zäöüñ]+/gi, ' '))
    .split(' ')
    .filter((w) => w && !FUELLWOERTER.has(w))
    .join(' ');
}

/**
 * Vokabel-Bewertung nach Max' Regeln: Füllwörter, Klammerzusätze, Akzente und Groß-/Kleinschreibung sind egal,
 * kleine Tippfehler werden verziehen. Fehlt der spanische Artikel, zählt es noch nicht als richtig.
 */
export function checkVokabel(given: string, accepted: string[]): CheckResult {
  const g = vokabelKern(given);
  if (!g) return { ok: false };
  for (const a of accepted) {
    const n = vokabelKern(a);
    const voll = normalizeText(a) === normalizeText(given);
    if (n === g) return voll ? { ok: true } : { ok: true, note: `Richtig – im Buch steht: „${a}“` };
    const ohneArtikel = n.split(' ').filter((w, i) => !(i === 0 && ARTIKEL.has(w))).join(' ');
    if (ohneArtikel !== n && (ohneArtikel === g || g.split(' ').slice(1).join(' ') === ohneArtikel))
      return { ok: false, note: `Fast – achte auf den Artikel: „${a}“` };
    const allowed = n.length >= 10 ? 2 : n.length >= 5 ? 1 : 0;
    if (allowed && levenshtein(n, g) <= allowed) return { ok: true, note: `Kleiner Tippfehler – richtig geschrieben: „${a}“` };
  }
  return { ok: false };
}

export function parseNumber(s: string): number | null {
  const cleaned = s
    .replace(/\s/g, '')
    .replace(/[a-zA-ZäöüÄÖÜ%°Ω€$]+$/g, '') // Einheiten am Ende ignorieren
    .replace(/^[a-zA-Z]+=/, '');
  if (!cleaned) return null;
  // 1.234,5 → 1234.5 ; 3,5 → 3.5
  let t = cleaned;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else t = t.replace(',', '.');
  const direct = Number(t);
  if (Number.isFinite(direct)) return direct;
  const c = tryCompile(t);
  if (c && c.vars.length === 0) {
    try {
      const v = c.fn();
      return Number.isFinite(v) ? v : null;
    } catch {
      return null;
    }
  }
  return null;
}

export function checkNumber(given: string, accepted: string[], tolerance = 0.01): CheckResult {
  const g = parseNumber(given);
  if (g === null) return { ok: false, note: 'Bitte eine Zahl eingeben.' };
  for (const a of accepted) {
    const v = parseNumber(a);
    if (v === null) continue;
    const tol = Math.max(tolerance, Math.abs(v) * 1e-9);
    if (Math.abs(g - v) <= tol) return { ok: true };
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

export function correctAnswerText(q: Question): string {
  if (q.type === 'input') return (q.answers ?? []).join(' / ');
  const tick = '`';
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

/**
 * Prüft einen Rechenweg Zeile für Zeile.
 * - expr: jede Zeile muss gleichwertig zur Lösung sein (Umformungen ohne Fehler)
 * - equation: jede Zeile muss von der Lösung erfüllt werden
 * - number: Zeilen mit reinem Zahlenterm werden ausgerechnet und mit der vorherigen Zeile verglichen
 */
export function checkSteps(ex: Exercise, lines: string[]): StepStatus[] {
  const v = ex.variable || 'x';
  return lines.map((raw, idx) => {
    const line = raw.trim();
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
      const res = sols.map((s) => equationHolds(line, { [v]: s }));
      if (res.some((r) => r === null)) return 'unknown';
      return res.some((r) => r) ? 'ok' : 'wrong';
    }
    if (ex.mode === 'number') {
      // Kette wie "= 2 * 5 = 10": alle Teile müssen gleich sein
      const parts = line.split('=').map((p) => p.trim()).filter(Boolean);
      const vals = parts.map((p) => {
        try {
          const c = tryCompile(p.replace(/[a-zA-Z]+$/, ''));
          return c && c.vars.length === 0 ? evaluate(p) : null;
        } catch {
          return null;
        }
      });
      const nums = vals.filter((x): x is number => x !== null && Number.isFinite(x));
      if (nums.length < 2) return idx === lines.length - 1 && nums.length === 1 && checkNumber(String(nums[0]), [ex.answer], ex.tolerance ?? 0.01).ok ? 'ok' : 'unknown';
      return nums.every((n) => Math.abs(n - nums[0]) <= 1e-6 * Math.max(1, Math.abs(n))) ? 'ok' : 'wrong';
    }
    return 'unknown';
  });
}
