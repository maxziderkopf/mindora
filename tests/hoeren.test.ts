// Anhören merkt sich die Stelle: bei jedem Satz, auch ohne Bildschirm, und über einen Neustart hinweg.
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

import { getStats } from '../src/lib/activity';
import { hoerkapitel, merkeSatz, startsatz, zuEndeGehoert } from '../src/lib/hoeren';
import { nextStep, saveProgress } from '../src/lib/progress';
import { lessonSegments } from '../src/lib/segments';
import { getVersion, installPack, loadState, resetAll, state, updateProfile } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const bloecke = (k: string) => [
  { id: `${k}-b0`, type: 'heading', text: 'Anfang' },
  { id: `${k}-b1`, type: 'text', text: 'Eins ist da. Zwei ist da. Drei ist da.' },
  { id: `${k}-b2`, type: 'deeper', title: 'Mehr', text: 'Tief eins. Tief zwei.' },
  { id: `${k}-b3`, type: 'list', items: ['Vier', 'Fünf'] },
  { id: `${k}-b4`, type: 'text', text: 'Sechs ist da.' },
];
const pack = {
  id: 't-bio', version: 1, subject: { id: 'bio', name: 'Bio', icon: 'book', color: '#4d8dff' },
  nodes: [
    { id: 'thema', subjectId: 'bio', parentId: null, title: 'Zelle', order: 1, blocks: [] },
    ...['a', 'b', 'c'].map((k, i) => ({ id: k, subjectId: 'bio', parentId: 'thema', title: `Kapitel ${k}`, order: i, blocks: bloecke(k) })),
  ],
  questions: [], cards: [], exercises: [],
} as unknown as ContentPack;

/** Wie im Vorlese-Player: erst der Titel, dann alle Sätze. */
const saetze = (k: string, auf: string[] = []) => [{ id: `title-${k}`, blockId: `title-${k}` }, ...lessonSegments(state.nodes[k].blocks, 'de-DE', new Set(auf))];
/** Ohne Sprung von einem Satz zum nächsten bis zu diesem vorlesen. */
const hoere = (k: string, bis: number) => {
  for (let i = 0; i <= bis; i++) merkeSatz(k, saetze(k), i, Math.max(0, i - 1));
};
const id = (k: string, platz: number) => saetze(k)[platz].id;

beforeEach(async () => {
  await resetAll();
  installPack(pack);
});

describe('Anhören merkt sich die Stelle', () => {
  it('geht nach einem Neustart beim selben Satz weiter', async () => {
    expect(startsatz('a', saetze('a'))).toBe(0);
    hoere('a', 3);
    expect(id('a', 3)).toBe('a-b1~1');
    await loadState();
    expect(startsatz('a', saetze('a'))).toBe(3);
    // Auch beim Öffnen zum Lesen ist das die Stelle
    expect(state.progress.a.lastBlock).toBe('a-b1');
  });

  it('zählt als gelesen, was zu Ende vorgelesen wurde, aber nicht, was übersprungen wurde', () => {
    hoere('a', 4);
    expect(state.progress.a.readBlocks).toEqual([]);
    hoere('a', 5);
    expect(state.progress.a.readBlocks).toEqual(['a-b1']);
    expect(getStats().total.sections).toBe(1);
    // Auf den letzten Satz getippt
    merkeSatz('a', saetze('a'), 7);
    expect(state.progress.a.readBlocks).toEqual(['a-b1']);
    // Mehrere Sätze auf einmal vergangen, weil das Handy gebremst hat
    merkeSatz('b', saetze('b'), 7, 1);
    expect(state.progress.b.readBlocks).toEqual(['b-b1', 'b-b3']);
  });

  it('beginnt nach dem Schluss wieder vorn und hat das Kapitel abgeschlossen', () => {
    hoere('a', 7);
    zuEndeGehoert('a');
    expect(state.progress.a).toMatchObject({ completed: true, satz: undefined });
    expect(startsatz('a', saetze('a'))).toBe(0);
    expect(getStats().total.lessons).toBe(1);
    // Beim zweiten Hören bleibt die Stelle trotzdem erhalten
    hoere('a', 4);
    expect(startsatz('a', saetze('a'))).toBe(4);
    expect(startsatz('a', saetze('a'), true)).toBe(4);
    zuEndeGehoert('a');
    expect(getStats().total.lessons).toBe(1);
  });

  it('richtet sich im geöffneten Kapitel danach, wo zuletzt gelesen wurde', () => {
    hoere('a', 3);
    saveProgress('a', { lastBlock: 'a-b4' });
    expect(startsatz('a', saetze('a'), true)).toBe(7);
    // „Anhören“ von außen geht beim Gehörten weiter
    expect(startsatz('a', saetze('a'))).toBe(3);
    // Nur gelesen, nie gehört: Anhören beginnt vorn
    saveProgress('b', { lastBlock: 'b-b3' });
    expect(startsatz('b', saetze('b'))).toBe(0);
    expect(startsatz('b', saetze('b'), true)).toBe(5);
  });

  it('nimmt den nächsten Satz, wenn es den gemerkten nicht mehr gibt', () => {
    // In der aufgeklappten Vertiefung aufgehört, beim nächsten Mal ist sie zu
    const auf = saetze('a', ['a-b2']);
    merkeSatz('a', auf, auf.findIndex((s) => s.id === 'a-b2~1'));
    expect(id('a', startsatz('a', saetze('a')))).toBe('a-b3~0');
    // Satz durch eine Änderung am Text weggefallen
    saveProgress('b', { satz: 'b-b1~9' });
    expect(id('b', startsatz('b', saetze('b')))).toBe('b-b1~0');
    saveProgress('b', { satz: 'gibt-es-nicht~1' });
    expect(startsatz('b', saetze('b'))).toBe(0);
  });

  it('wählt beim Hören mehrerer Kapitel das zuletzt gehörte, sonst das erste ungelesene', () => {
    const alle = ['a', 'b', 'c'];
    vi.useFakeTimers({ now: 1e12 });
    expect(hoerkapitel(alle)).toBe('a');
    zuEndeGehoert('a');
    expect(hoerkapitel(alle)).toBe('b');
    alle.forEach(zuEndeGehoert);
    expect(hoerkapitel(alle)).toBe('a');
    vi.advanceTimersByTime(1000);
    hoere('c', 2);
    vi.advanceTimersByTime(1000);
    hoere('b', 2);
    expect(hoerkapitel(alle)).toBe('b');
    zuEndeGehoert('b');
    expect(hoerkapitel(alle)).toBe('c');
    expect(hoerkapitel([])).toBeUndefined();
    vi.useRealTimers();
  });

  it('bietet das Kapitel auf der Startseite zum Weiterlesen an', () => {
    updateProfile({ lastPosition: { route: '/learn/a', label: 'Kapitel a', sub: '', nodeId: 'a', ts: Date.now() } });
    hoere('a', 5);
    expect(nextStep()).toMatchObject({ title: 'Kapitel a', action: 'Weiterlesen', route: '/learn/a' });
  });

  it('baut die Anzeige nur bei einem neuen Abschnitt neu auf', () => {
    hoere('a', 2);
    const vorher = getVersion();
    merkeSatz('a', saetze('a'), 3, 2);
    expect(state.progress.a.satz).toBe('a-b1~1');
    expect(getVersion()).toBe(vorher);
    merkeSatz('a', saetze('a'), 5, 4);
    expect(getVersion()).toBeGreaterThan(vorher);
  });
});
