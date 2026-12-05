// Prüft alle Inhaltspakete: gültige Antworten, lösbare Aufgaben, existierende Grafiken, eindeutige IDs.
import { describe, expect, it } from 'vitest';
import mathe from '../src/content/seed-mathematik';
import info from '../src/content/seed-informatik';
import physik from '../src/content/pack-physik';
import englisch from '../src/content/pack-englisch';
import cpp from '../src/content/pack-cpp';
import oop from '../src/content/pack-oop';
import vokabeln from '../src/content/pack-vokabeln';
import druck3d from '../src/content/pack-3d-druck';
import { checkExercise, gradeQuestion } from '../src/lib/answerCheck';
import { VISUALS } from '../src/visuals';
import type { Question } from '../src/lib/types';

const packs = [mathe, info, physik, englisch, cpp, oop, vokabeln, druck3d];

describe.each(packs.map((p) => [p.id, p] as const))('Paket %s', (_id, pack) => {
  it('hat eindeutige IDs und gültige Verweise', () => {
    const ids = [...pack.nodes, ...pack.questions, ...pack.cards, ...pack.exercises].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const nodeIds = new Set(pack.nodes.map((n) => n.id));
    for (const n of pack.nodes) if (n.parentId) expect(nodeIds.has(n.parentId)).toBe(true);
    for (const x of [...pack.questions, ...pack.cards, ...pack.exercises]) expect(nodeIds.has(x.nodeId)).toBe(true);
    const blockIds = pack.nodes.flatMap((n) => n.blocks.map((b) => b.id));
    expect(new Set(blockIds).size).toBe(blockIds.length);
  });

  it('jede Frage ist mit ihrer eigenen Lösung richtig beantwortbar', () => {
    for (const q of pack.questions as Question[]) {
      expect(q.prompt.length, q.id).toBeGreaterThan(3);
      if (q.type === 'single' || q.type === 'multi') {
        expect(q.options!.length, q.id).toBeGreaterThanOrEqual(2);
        for (const c of q.correct!) expect(c, q.id).toBeLessThan(q.options!.length);
        const answer = q.type === 'single' ? q.correct![0] : q.correct;
        expect(gradeQuestion(q, answer).ok, q.id).toBe(true);
      } else if (q.type === 'line') {
        expect(q.lines!.length, q.id).toBeGreaterThan(1);
        expect(q.correct![0], q.id).toBeLessThan(q.lines!.length);
        expect(gradeQuestion(q, q.correct![0]).ok, q.id).toBe(true);
      } else if (q.type === 'order') {
        const lines = q.lines!;
        expect(lines.length, q.id).toBeGreaterThan(1);
        expect(gradeQuestion(q, lines.map((_, i) => i)).ok, q.id).toBe(true);
        expect(gradeQuestion(q, [...lines.keys()].reverse()).ok, q.id).toBe(lines.join() === [...lines].reverse().join());
      } else if (q.type === 'truefalse') {
        expect(gradeQuestion(q, q.correct![0]).ok, q.id).toBe(true);
        expect(gradeQuestion(q, 1 - q.correct![0]).ok, q.id).toBe(false);
      } else {
        expect(q.answers!.length, q.id).toBeGreaterThan(0);
        for (const a of q.answers!) expect(gradeQuestion(q, a).ok, `${q.id}: ${a}`).toBe(true);
      }
    }
  });

  it('jede Übungsaufgabe akzeptiert ihre Musterlösung', () => {
    for (const ex of pack.exercises as any[]) {
      if (ex.mode === 'self') {
        expect(ex.solutionCode?.length, ex.id).toBeGreaterThan(10);
        continue;
      }
      expect(checkExercise(ex, ex.answer).ok, ex.id).toBe(true);
      expect(ex.solution.length, ex.id).toBeGreaterThan(0);
    }
  });

  it('Texte enthalten keine HTML-Reste', () => {
    for (const n of pack.nodes) for (const b of n.blocks) if ('text' in b) expect(b.text.replace(/`[^`]*`/g, ''), n.id).not.toMatch(/&[a-z]+;|<\/?[a-z]+[ >]/i);
  });

  it('verwendet nur existierende Grafiken', () => {
    for (const n of pack.nodes) for (const b of n.blocks) if (b.type === 'visual') expect(VISUALS[b.visual], `${n.id}: ${b.visual}`).toBeTruthy();
  });
});

it('Vokabel-IDs hängen am Wort, nicht an der Zeilennummer', () => {
  // Kommt ein Wort mittendrin dazu (z. B. eine geklärte offene Frage), bleibt der Lernstand der anderen erhalten.
  const ids = [...vokabeln.questions, ...vokabeln.cards].map((x) => x.id);
  expect(ids).toContain('vok-unidad-5-vocabulario-la-persona-schreiben');
  expect(ids.some((id) => /-z\d+-/.test(id))).toBe(false);
});

it('Katalog kennt die Version jedes importierten Pakets', async () => {
  const { CATALOG } = await import('../src/content/catalog');
  for (const p of [cpp, oop, vokabeln, druck3d]) expect(CATALOG.find((c) => c.id === p.id)?.version, p.id).toBe(p.version);
});

it('Beispieldaten haben genug Inhalt zum Ausprobieren', () => {
  const total = (k: 'nodes' | 'questions' | 'cards' | 'exercises') => packs.reduce((a, p) => a + p[k].length, 0);
  expect(total('nodes')).toBeGreaterThan(20);
  expect(total('questions')).toBeGreaterThan(120);
  expect(total('cards')).toBeGreaterThan(80);
  expect(total('exercises')).toBeGreaterThan(10);
  console.log(`Inhalte: ${total('nodes')} Kapitel, ${total('questions')} Fragen, ${total('cards')} Karten, ${total('exercises')} Aufgaben`);
});
