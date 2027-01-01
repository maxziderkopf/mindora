// Unterbrochene Quiz-Runden und Prüfungen gehen nach einem Neustart an derselben Stelle weiter.
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Ersatz für IndexedDB
const speicher = vi.hoisted(() => new Map<string, Map<string, any>>());
vi.mock('../src/lib/db', () => {
  const fach = (s: string) => speicher.get(s) ?? speicher.set(s, new Map()).get(s)!;
  return {
    getAll: async (s: string) => [...fach(s).values()],
    get: async (s: string, k: string) => structuredClone(fach(s).get(k)),
    put: async (s: string, v: any) => void fach(s).set(v.id, structuredClone(v)),
    putMany: async (s: string, l: any[]) => l.forEach((v) => fach(s).set(v.id, v)),
    delMany: async (s: string, l: string[]) => l.forEach((k) => fach(s).delete(k)),
    clearAll: async () => speicher.clear(),
  };
});

import { angefangeneRunde, holePruefung, holeRunde } from '../src/lib/offen';
import { nextStep } from '../src/lib/progress';
import { installPack, loadState, merkeOffen, remove, resetAll, state, updateProfile, vergissOffen } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const frage = (n: number) => ({ id: `q${n}`, nodeId: 'kap', type: 'single' as const, prompt: `Frage ${n}?`, options: ['a', 'b', 'c'], correct: [0], explanation: 'Darum.', difficulty: 1 as const });
const pack = {
  id: 't-bio', version: 1, subject: { id: 'bio', name: 'Bio', icon: 'book', color: '#4d8dff' },
  nodes: [
    { id: 'thema', subjectId: 'bio', parentId: null, title: 'Zelle', order: 1, blocks: [] },
    { id: 'kap', subjectId: 'bio', parentId: 'thema', title: 'Aufbau', order: 1, blocks: [{ id: 'b0', type: 'text', text: 'Text.' }] },
  ],
  questions: [1, 2, 3, 4].map(frage), cards: [], exercises: [],
} as unknown as ContentPack;

const runde = (mehr = {}) =>
  merkeOffen('runde', {
    nr: 'abc', scope: 'thema', cfg: { mode: 'mixed', diff: 0, count: 10 }, fragen: ['q1', 'q2', 'q3', 'q1'], platz: 1, reihenfolge: { q1: [2, 0, 1], q2: [1, 2, 0] },
    antwort: 2, urteil: { ok: false }, ergebnisse: [{ frage: 'q1', ok: false, given: 1, retry: false }, { frage: 'q2', ok: false, given: 2, retry: false }], neuSicher: 0, ...mehr,
  });
const pruefung = (mehr = {}) =>
  merkeOffen('pruefung', { von: 'thema', scopes: ['thema'], anzahl: 10, minuten: 20, fragen: ['q1', 'q2', 'q3'], platz: 2, antworten: { q1: 0 }, markiert: ['q2'], benutzt: 8 * 60_000, ...mehr });

beforeEach(async () => {
  await resetAll();
  installPack(pack);
});

describe('Angefangene Runde', () => {
  it('ist nach einem Neustart noch da, mit Antwort, Urteil und Reihenfolge der Antworten', async () => {
    runde();
    state.runde = undefined;
    await loadState();
    const r = holeRunde()!;
    expect(r.fragen.map((q) => q.prompt)).toEqual(['Frage 1?', 'Frage 2?', 'Frage 3?', 'Frage 1?']);
    expect(r).toMatchObject({ nr: 'abc', platz: 1, antwort: 2, urteil: { ok: false }, reihenfolge: { q2: [1, 2, 0] } });
    vergissOffen('runde');
    await loadState();
    expect(holeRunde()).toBeUndefined();
  });

  it('übersteht, dass es Fragen nach einer Aktualisierung nicht mehr gibt', () => {
    runde();
    remove('questions', ['q1']); // davor und danach: gleiche Stelle, eine Frage weniger
    expect(holeRunde()).toMatchObject({ platz: 0, antwort: 2, urteil: { ok: false }, ergebnisse: [{ frage: 'q2' }] });
    remove('questions', ['q2']); // die offene Frage selbst: weiter mit der nächsten, noch unbeantwortet
    expect(holeRunde()).toMatchObject({ platz: 0, antwort: undefined, urteil: undefined });
    expect(holeRunde()!.fragen.map((q) => q.id)).toEqual(['q3']);
    remove('questions', ['q3']);
    expect(holeRunde()).toBeUndefined();
  });

  it('geht auch vom Kapitel aus weiter, aber nur von dem, zu dem sie gehört', () => {
    runde();
    expect([angefangeneRunde('thema')?.nr, angefangeneRunde('kap')?.nr]).toEqual(['abc', undefined]);
  });

  it('steht auf der Startseite, bis danach etwas gelesen wurde', () => {
    runde({ platz: 0, antwort: 1, urteil: undefined, ergebnisse: [] }); // nur geöffnet, noch nichts beantwortet
    expect(nextStep()).toMatchObject({ title: 'Aufbau', action: 'Lesen' });
    runde();
    expect(nextStep()).toEqual({ title: 'Zelle', detail: 'Angefangene Runde · Frage 2 von 4', action: 'Weitermachen', route: '/quiz/thema?runde=abc' });
    updateProfile({ lastPosition: { route: '/cards/all', label: 'Karten', ts: Date.now() + 1000 } });
    expect(nextStep()!.action).toBe('Weitermachen');
    updateProfile({ lastPosition: { route: '/learn/kap', label: 'Aufbau', nodeId: 'kap', ts: Date.now() + 1000 } });
    expect(nextStep()).toMatchObject({ title: 'Aufbau', action: 'Lesen' });
  });

  it('verschwindet mit „Alle Daten löschen“', async () => {
    runde();
    pruefung();
    await resetAll();
    await loadState();
    expect([state.runde, state.pruefung]).toEqual([undefined, undefined]);
  });
});

describe('Angefangene Prüfung', () => {
  it('geht mit Antworten und restlicher Zeit weiter', async () => {
    pruefung();
    await loadState();
    expect(holePruefung(null)).toMatchObject({ platz: 2, antworten: { q1: 0 }, markiert: ['q2'], benutzt: 480_000 });
    expect(nextStep()).toEqual({ title: 'Prüfung', detail: 'Frage 3 von 3 · noch 12 Min.', action: 'Weitermachen', route: '/exam' });
    remove('questions', ['q3']);
    expect(holePruefung(null)!.platz).toBe(1);
  });

  it('drängt sich nicht vor, wenn man eine andere Prüfung öffnet', () => {
    pruefung();
    expect(holePruefung('thema')).toBeDefined();
    expect(holePruefung('bio')).toBeUndefined();
  });
});
