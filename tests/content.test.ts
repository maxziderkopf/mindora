// Prüft den Umwandler inhalte/ → Themen und alle Themen, die gerade in der App stecken:
// gültige Antworten, lösbare Aufgaben, existierende Grafiken, eindeutige und stabile IDs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { baueAlle, baueThema } from '../scripts/inhalte.mjs';
import { CATALOG } from '../src/content/catalog';
import { checkExercise, checkSteps, gradeQuestion } from '../src/lib/answerCheck';
import { VISUALS } from '../src/visuals';
import type { ContentPack, Question } from '../src/lib/types';

const FIXTURE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'inhalte');
const beispiel: ContentPack[] = baueAlle(FIXTURE);
const echte: ContentPack[] = await Promise.all(CATALOG.map((p) => p.load()));

function pruefePaket(pack: ContentPack) {
  const ids = [...pack.nodes, ...pack.questions, ...pack.cards, ...pack.exercises].map((x) => x.id);
  expect(new Set(ids).size, 'IDs eindeutig').toBe(ids.length);
  const nodeIds = new Set(pack.nodes.map((n) => n.id));
  for (const n of pack.nodes) if (n.parentId) expect(nodeIds.has(n.parentId)).toBe(true);
  for (const x of [...pack.questions, ...pack.cards, ...pack.exercises]) expect(nodeIds.has(x.nodeId), x.id).toBe(true);
  const blockIds = pack.nodes.flatMap((n) => n.blocks.map((b) => b.id));
  expect(new Set(blockIds).size).toBe(blockIds.length);
  for (const n of pack.nodes) for (const b of n.blocks) if (b.type === 'visual') expect(VISUALS[b.visual], `${n.id}: ${b.visual}`).toBeTruthy();

  for (const q of pack.questions as Question[]) {
    expect(q.prompt.length, q.id).toBeGreaterThan(3);
    if (q.type === 'single' || q.type === 'multi') {
      expect(q.options!.length, q.id).toBeGreaterThanOrEqual(2);
      for (const c of q.correct!) expect(c, q.id).toBeGreaterThanOrEqual(0);
      expect(gradeQuestion(q, q.type === 'single' ? q.correct![0] : q.correct).ok, q.id).toBe(true);
    } else if (q.type === 'line') {
      expect(gradeQuestion(q, q.correct![0]).ok, q.id).toBe(true);
    } else if (q.type === 'order') {
      expect(gradeQuestion(q, q.lines!.map((_, i) => i)).ok, q.id).toBe(true);
    } else if (q.type === 'truefalse') {
      expect(gradeQuestion(q, q.correct![0]).ok, q.id).toBe(true);
      expect(gradeQuestion(q, 1 - q.correct![0]).ok, q.id).toBe(false);
    } else {
      for (const a of q.answers!) expect(gradeQuestion(q, a).ok, `${q.id}: ${a}`).toBe(true);
    }
  }
  for (const ex of pack.exercises as any[]) {
    if (ex.mode === 'self') expect(ex.solutionCode?.length, ex.id).toBeGreaterThan(5);
    else {
      expect(checkExercise(ex, ex.answer).ok, ex.id).toBe(true);
      expect(checkSteps(ex, ex.solution), `${ex.id}: Lösungsweg`).not.toContain('wrong');
    }
  }
}

describe.each([...beispiel, ...echte].map((p) => [p.subject.name, p] as const))('Thema %s', (_name, pack) => {
  it('ist gültig und jede Frage/Aufgabe mit ihrer eigenen Lösung lösbar', () => pruefePaket(pack));
  it('steht mit derselben Version im Katalog', () => {
    if (beispiel.includes(pack)) return;
    expect(CATALOG.find((c) => c.id === pack.id)?.version).toBe(pack.version);
  });
});

describe('Umwandler inhalte/ → Themen', () => {
  const [p] = beispiel;

  it('liest Thema, Kapitel und Unterkapitel; Ordner mit _ werden ignoriert', () => {
    expect(beispiel).toHaveLength(1);
    expect(p.id).toBe('t-beispielthema');
    expect(p.subject).toMatchObject({ id: 'subj-beispielthema', name: 'Beispielthema', icon: 'leaf', color: '#2fd38c' });
    expect(p.nodes.map((n) => n.title)).toEqual(['Die Grundlagen', 'Vertiefung', 'Vokabeln']);
    const vertiefung = p.nodes.find((n) => n.title === 'Vertiefung')!;
    expect(p.nodes.find((n) => n.title === 'Vokabeln')!.parentId).toBe(vertiefung.id);
  });

  it('macht aus der Lektion Blöcke und nimmt die Sonderblöcke heraus', () => {
    const n = p.nodes[0];
    expect(n.description).toBe('Alles einmal ausprobiert');
    expect(n.blocks.map((b) => b.type)).toEqual(['heading', 'text', 'callout', 'formula', 'code', 'visual']);
    expect(JSON.stringify(n.blocks)).not.toContain('frage');
    expect(n.blocks[0].id).toBe(`${n.id}-b0`);
  });

  it('erkennt alle Fragearten', () => {
    const typ = (start: string) => p.questions.find((q) => q.prompt.startsWith(start))!;
    expect(typ('Wo liegt').type).toBe('single');
    expect(typ('Welche gehören').type).toBe('multi');
    expect(typ('Mitochondrien').correct).toEqual([0]);
    expect(typ('Berechne').answerMode).toBe('number');
    expect(typ('Leite ab').answerMode).toBe('expr');
    expect(typ('Leite ab').difficulty).toBe(2);
    expect(typ('Was gibt').code).toBe('print(2 ** 3)');
    expect(typ('Welche Zeile').correct).toEqual([1]);
    expect(typ('Bring').type).toBe('order');
  });

  it('vergibt IDs aus den Texten, doppelte bekommen eine Nummer', () => {
    const ids = p.questions.filter((q) => q.prompt === 'Wo liegt die DNA?').map((q) => q.id);
    expect(ids).toEqual(['t-beispielthema-grundlagen-f-wo-liegt-die-dna', 't-beispielthema-grundlagen-f-wo-liegt-die-dna-2']);
    expect(p.cards.map((c) => c.back)).toContain('Erste\nZweite');
    expect(p.cards).toHaveLength(2 + 4 * 2);
  });

  it('macht aus Vokabeln Karten in beide Richtungen, Auswahl und Schreiben', () => {
    const v = p.questions.filter((q) => q.id.includes('-v-to-assess-sth'));
    expect(v.map((q) => q.type).sort()).toEqual(['input', 'single']);
    const schreiben = v.find((q) => q.type === 'input')!;
    expect(schreiben.answerMode).toBe('vokabel');
    expect(gradeQuestion(schreiben as Question, 'assess').ok).toBe(true);
    expect(p.cards.find((c) => c.id.endsWith('-v-shortage-of-hin'))!.back).toBe('🇩🇪 Mangel, Knappheit (an)\nHinweis');
  });

  it('übernimmt Übungsaufgaben aller Arten', () => {
    expect(p.exercises.map((e) => e.mode)).toEqual(['equation', 'expr', 'number', 'self']);
    expect(p.exercises[3].solutionCode).toContain('return a + b;');
  });

  it('Version ändert sich genau dann, wenn sich der Inhalt ändert', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const dir = path.join(tmp, 'Test');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, '01 A.md'), '# A\n\nText.');
    const v1 = baueThema(dir).version;
    expect(baueThema(dir).version).toBe(v1);
    fs.writeFileSync(path.join(dir, '02 B.md'), '# B');
    const p2 = baueThema(dir);
    expect(p2.version).not.toBe(v1);
    expect(p2.nodes[0].id).toBe('t-test-a');
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('merkt sich, welches Fach nicht zur Schule gehört', () => {
    expect(p.subject).not.toHaveProperty('schule');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const dir = path.join(tmp, 'Hobby');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'thema.json'), '{ "schule": false }');
    expect(baueThema(dir).subject.schule).toBe(false);
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('meldet kaputte Blöcke mit Datei und Grund', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const dir = path.join(tmp, 'Kaputt');
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, '01 X.md'), '# X\n\n```fragen\n[ { "frage": "Ohne Antwort?" } ]\n```\n');
    expect(() => baueThema(dir)).toThrow(/01 X\.md.*Ohne Antwort/);
    fs.writeFileSync(path.join(dir, '01 X.md'), '# X\n\n```fragen\n[ kein json ]\n```\n');
    expect(() => baueThema(dir)).toThrow(/kein gültiges JSON/);
    fs.writeFileSync(path.join(dir, '01 X.md'), '# X\n\n```fragen\n[ { "frage": "Zweimal?", "richtig": "Ja", "falsch": ["Nein", "Ja "] } ]\n```\n');
    expect(() => baueThema(dir)).toThrow(/„Ja“ steht doppelt da/);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
