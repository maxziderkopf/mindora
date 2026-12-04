// Prüft alle Inhaltspakete: gültige Antworten, lösbare Aufgaben, existierende Grafiken, eindeutige IDs.
import { describe, expect, it } from 'vitest';
import mathe from '../src/content/seed-mathematik';
import info from '../src/content/seed-informatik';
import physik from '../src/content/pack-physik';
import englisch from '../src/content/pack-englisch';
import { checkExercise, gradeQuestion } from '../src/lib/answerCheck';
import { VISUALS } from '../src/visuals';
import type { Question } from '../src/lib/types';

const packs = [mathe, info, physik, englisch];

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
      expect(checkExercise(ex, ex.answer).ok, ex.id).toBe(true);
      expect(ex.solution.length, ex.id).toBeGreaterThan(0);
    }
  });

  it('verwendet nur existierende Grafiken', () => {
    for (const n of pack.nodes) for (const b of n.blocks) if (b.type === 'visual') expect(VISUALS[b.visual], `${n.id}: ${b.visual}`).toBeTruthy();
  });
});

it('Beispieldaten haben genug Inhalt zum Ausprobieren', () => {
  const total = (k: 'nodes' | 'questions' | 'cards' | 'exercises') => packs.reduce((a, p) => a + p[k].length, 0);
  expect(total('nodes')).toBeGreaterThan(20);
  expect(total('questions')).toBeGreaterThan(120);
  expect(total('cards')).toBeGreaterThan(80);
  expect(total('exercises')).toBeGreaterThan(10);
  console.log(`Inhalte: ${total('nodes')} Kapitel, ${total('questions')} Fragen, ${total('cards')} Karten, ${total('exercises')} Aufgaben`);
});
