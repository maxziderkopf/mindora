// Jedes Wort kommt in einer Quizrunde und in einer Prüfung nur einmal dran.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// Quiz und Prüfung fragen schon beim Laden nach Adresse und Fenster des Browsers
vi.hoisted(() => Object.assign(globalThis, { window: globalThis, location: { hash: '' }, addEventListener: () => {} }));
vi.mock('../src/lib/db', () => ({ putMany: async () => {}, put: async () => {}, delMany: async () => {}, clearAll: async () => {} }));

import { baueAlle, baueThema } from '../scripts/inhalte.mjs';
import { pickExam } from '../src/features/Exam';
import { selectQuestions, updateQuestionStat } from '../src/features/Quiz';
import { installPack, resetAll, state } from '../src/lib/store';
import { wort } from '../src/lib/wort';
import type { ContentPack, Question } from '../src/lib/types';

// Acht Wörter aus der Liste, eins mit eigenen Fragen (weil mehrere Antworten gelten) und drei Fragen ohne Vokabel
const LISTE = ['la sal :: das Salz', 'el ajo :: der Knoblauch', 'la piña :: die Ananas', 'el zumo :: der Saft', 'el pollo :: das Hähnchen', 'la miel :: der Honig', 'más :: mehr', 'algo :: etwas'];
const EIGENE = [
  { frage: 'Was bedeutet 🇪🇸 **el invitado/la invitada**?', richtig: 'der Gast', falsch: ['die Einladung', 'das Getränk'], erklaerung: 'Gast.' },
  { frage: 'Übersetze ins Spanische: 🇩🇪 „der Gast“', antwort: ['el invitado/la invitada', 'el invitado'], modus: 'vokabel', erklaerung: 'Gast.' },
  ...['Madrid', 'Sevilla', 'Bilbao'].map((stadt) => ({ frage: `Wo liegt ${stadt}?`, richtig: 'Spanien', falsch: ['Peru', 'Chile'], erklaerung: 'Darum.' })),
];
let echt: ContentPack[];
let probe: ContentPack;

const PAARE = LISTE.length + 1;
const GRUPPEN = PAARE + 3;
const woerter = (l: Question[]) => new Set(l.map(wort)).size;
const quiz = (mode: 'mixed' | 'new' | 'mistakes' | 'all', count: number, scope = 'all') => selectQuestions(scope, { mode, diff: 0, count });
const wiederhole = (mal: number, was: () => void) => Array.from({ length: mal }, was);

beforeAll(() => {
  echt = baueAlle('inhalte') as ContentPack[];
  const ordner = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-')), 'Spanisch');
  fs.mkdirSync(ordner);
  fs.writeFileSync(path.join(ordner, '01 Essen.md'), `# Essen\nText.\n\n\`\`\`vokabeln es\n${LISTE.join('\n')}\n\`\`\`\n\n\`\`\`fragen\n${JSON.stringify(EIGENE)}\n\`\`\`\n`);
  probe = baueThema(ordner) as ContentPack;
  fs.rmSync(path.dirname(ordner), { recursive: true });
});
beforeEach(async () => {
  await resetAll();
  installPack(probe);
});

describe('Quiz', () => {
  it('erkennt beide Fragen zu einem Wort, auch selbst geschriebene', () => {
    const fragen = Object.values(state.questions);
    expect(fragen).toHaveLength(2 * PAARE + 3);
    expect(woerter(fragen)).toBe(GRUPPEN);
  });

  it('fragt in einer Runde kein Wort doppelt ab', () => {
    for (const mode of ['mixed', 'new', 'all'] as const)
      for (const count of [5, 10, 20])
        wiederhole(50, () => {
          const runde = quiz(mode, count);
          expect(runde).toHaveLength(Math.min(count, GRUPPEN));
          expect(woerter(runde)).toBe(runde.length);
        });
  });

  it('übt beide Fragen zu einem Wort in getrennten Runden', () => {
    Object.values(state.questions).forEach((q) => updateQuestionStat(q, false));
    const uebe = () => {
      const runde = quiz('mistakes', 20);
      runde.forEach((q) => updateQuestionStat(q, true));
      return runde.length;
    };
    expect([uebe(), uebe(), uebe()]).toEqual([GRUPPEN, PAARE, 0]);
  });

  it('legt bei „Alle“ die beiden Fragen zu einem Wort weit auseinander', () => {
    for (const mode of ['mixed', 'all'] as const) {
      const alle = quiz(mode, 0);
      expect(new Set(alle)).toEqual(new Set(Object.values(state.questions)));
      const abstand = alle.map((q, i) => i - alle.findIndex((x) => wort(x) === wort(q))).filter((n) => n > 0);
      expect(abstand).toHaveLength(PAARE);
      expect(Math.min(...abstand)).toBeGreaterThanOrEqual(PAARE);
    }
  });
});

describe('Prüfung', () => {
  it('fragt kein Wort doppelt ab und ist trotzdem so lang wie möglich', () => {
    for (const count of [10, 15, 30])
      wiederhole(50, () => {
        const fragen = pickExam(['all'], count, new Set());
        expect(fragen).toHaveLength(Math.min(count, GRUPPEN));
        expect(woerter(fragen)).toBe(fragen.length);
      });
  });

  it('nimmt weiter andere Fragen als beim letzten Mal', () => {
    echt.forEach((p) => installPack(p));
    const letzte = pickExam(['all'], 15, new Set()).map((q) => q.id);
    wiederhole(20, () => expect(pickExam(['all'], 15, new Set(letzte)).filter((q) => letzte.includes(q.id))).toEqual([]));
  });
});

describe('Echte Inhalte', () => {
  it('haben zu jeder Vokabel zwei Fragen, die zusammengehören', () => {
    for (const p of echt) {
      const fragen = p.questions as Question[];
      const je = new Map<string, Question[]>();
      for (const q of fragen) je.set(wort(q), [...(je.get(wort(q)) ?? []), q]);
      for (const q of fragen.filter((x) => x.id.endsWith('-auswahl'))) expect(je.get(wort(q))!.map((x) => x.id)).toContain(q.id.replace(/auswahl$/, 'schreiben'));
    }
  });

  it('kommen in jedem Fach ohne doppeltes Wort dran', () => {
    echt.forEach((p) => installPack(p));
    for (const fach of Object.keys(state.subjects))
      for (const mode of ['mixed', 'all'] as const)
        wiederhole(10, () => {
          const runde = quiz(mode, 20, fach);
          expect(woerter(runde)).toBe(runde.length);
        });
  });
});
