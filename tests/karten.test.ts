// Vokabelkarten: Die Rückrichtung darf die Antwort nicht direkt nach der Hinrichtung verraten.
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => Object.assign(globalThis, { window: globalThis, location: { hash: '' }, addEventListener: () => {} }));
vi.mock('../src/lib/db', () => ({ put: async () => {}, putMany: async () => {}, delMany: async () => {}, clearAll: async () => {} }));

import { buildSession } from '../src/features/Flashcards';
import { record } from '../src/lib/activity';
import { schedule } from '../src/lib/srs';
import { installPack, resetAll, state, updateSettings, upsert } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const TAG = 86_400_000;
const worte = (n: number, fach: string) => Array.from({ length: n }, (_, i) => i + 1).flatMap((i) => [`${fach}-v-${i}-hin`, `${fach}-v-${i}-rueck`]);
const fach = (id: string, karten: string[]) =>
  installPack({
    id: `t-${id}`, version: 1, subject: { id, name: id, icon: 'book', color: '#4d8dff' },
    nodes: [{ id: `${id}-k`, subjectId: id, parentId: null, title: id, order: 1, blocks: [] }],
    questions: [], exercises: [], cards: karten.map((k, order) => ({ id: k, nodeId: `${id}-k`, front: k, back: k, order })),
  } as unknown as ContentPack);
const runde = (scope = 'all', mehr = 0) => buildSession(scope, mehr).map((c) => c.id);
/** Karte vor so vielen Tagen mit „Gut“ bewertet */
const gelernt = (id: string, tage = 0) => {
  const ts = Date.now() - tage * TAG;
  upsert('cards', { ...state.cards[id], srs: schedule(state.cards[id].srs, 2, ts) });
  Object.assign(record('card', { meta: { wasNew: true } }), { ts });
  for (const e of Object.values(state.events)) if (e.ts > ts && tage) e.ts = ts;
};
const abstand = (liste: string[]) => Math.min(...liste.filter((x) => x.endsWith('-hin') && liste.includes(x.replace('-hin', '-rueck'))).map((x) => Math.abs(liste.indexOf(x.replace('-hin', '-rueck')) - liste.indexOf(x))));

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2027, 0, 11, 16, 0) });
  await resetAll();
  updateSettings({ newCardsPerDay: 6 });
});

describe('Vokabelkarten', () => {
  it('bringen am ersten Tag nur neue Wörter, keine verratenen Antworten', () => {
    fach('es', worte(10, 'es'));
    expect(runde()).toEqual([1, 2, 3, 4, 5, 6].map((i) => `es-v-${i}-hin`));
  });

  it('holen die Rückrichtung an einem anderen Tag nach', () => {
    fach('es', worte(10, 'es'));
    for (const i of [1, 2, 3]) gelernt(`es-v-${i}-hin`, 2); // seit gestern wieder fällig
    for (const i of [4, 5]) gelernt(`es-v-${i}-hin`, 0); // heute gelernt, heute nicht umdrehen
    const r = runde();
    expect(r.slice(0, 3)).toEqual(['es-v-1-hin', 'es-v-2-hin', 'es-v-3-hin']);
    expect(r.slice(3)).toEqual(['es-v-6-hin', 'es-v-7-hin', 'es-v-8-hin', 'es-v-9-hin']); // 6 am Tag, 2 davon schon heute
    vi.setSystemTime(Date.now() + TAG);
    for (const i of [1, 2, 3]) gelernt(`es-v-${i}-hin`, 0);
    vi.setSystemTime(Date.now() + TAG);
    expect(runde()).toContain('es-v-1-rueck');
  });

  it('kommen trotzdem beide dran, wenn es sonst nichts Neues gibt, aber mit Abstand', () => {
    fach('es', worte(4, 'es'));
    updateSettings({ newCardsPerDay: 20 });
    const r = runde();
    expect(r).toHaveLength(8);
    expect(abstand(r)).toBe(4);
  });

  it('stehen auch beim Wiederholen nicht direkt hintereinander', () => {
    fach('es', worte(4, 'es'));
    for (const id of worte(4, 'es')) gelernt(id, 3);
    const r = runde();
    expect(r).toHaveLength(8);
    expect(abstand(r)).toBe(4);
  });

  it('bleiben nach „Nochmal“ selbst vorn und wechseln sich weiter mit anderen Fächern ab', () => {
    fach('es', worte(10, 'es'));
    fach('de', ['de-k-a', 'de-k-b', 'de-k-c', 'de-k-d']);
    expect(runde()).toEqual(['es-v-1-hin', 'de-k-a', 'es-v-2-hin', 'de-k-b', 'es-v-3-hin', 'de-k-c']);
    upsert('cards', { ...state.cards['es-v-1-hin'], srs: schedule(state.cards['es-v-1-hin'].srs, 0) });
    vi.setSystemTime(Date.now() + 2 * 60_000);
    expect(runde()[0]).toBe('es-v-1-hin');
  });
});
