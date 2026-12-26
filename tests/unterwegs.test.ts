// „Für unterwegs laden“: Fach für Fach, mehrere nacheinander, und geladen ist nur, was wirklich auf dem Gerät liegt.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { plan } = vi.hoisted(() => ({ plan: {} as Record<string, Record<string, number[]>> }));
vi.mock('../src/content/stimmen.json', () => ({ default: plan }));

import { ladePaket, ladeStand, megabyte, pakete, pruefeStand } from '../src/lib/stimmdateien';
import { textPruefsumme, vorleseTexte } from '../src/lib/stimmen';
import { installPack, state, upsert } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const ORT = 'https://test.invalid/mindora/';
const MB = 1e6 / 6; // so viele Millisekunden Ton passen in ein MB

/** Ein Fach mit so vielen Lektionen; jede aufgenommene ist 2 MB groß. */
function fach(name: string, lektionen: number, { aufgenommen = lektionen, schule = true } = {}) {
  const nodes = Array.from({ length: lektionen }, (_, i) => ({
    id: `${name}-${i}`, subjectId: name, parentId: null, title: `${name} ${i}`, order: i, blocks: [{ id: `${name}-${i}-b`, type: 'text' as const, text: `Stoff ${i} in ${name}.` }],
  }));
  nodes.slice(0, aufgenommen).forEach((n) => (plan[textPruefsumme(vorleseTexte(n, 'de-DE').map((t) => t.text))] = { hyunsu: [0, 900, 2 * MB] }));
  installPack({ id: `t-${name}`, version: 1, subject: { id: name, name, icon: 'book', color: '#4d8dff', ...(schule ? {} : { schule }) }, nodes, questions: [], cards: [], exercises: [] } as ContentPack);
}
const finde = (name: string) => pakete('hyunsu').find((p) => p.name === name)!;

let speicher: Map<string, Response>;
let geholt: string[];
let voll: boolean;
beforeEach(async () => {
  speicher = new Map();
  geholt = [];
  voll = false;
  vi.stubGlobal('location', { href: ORT });
  vi.stubGlobal('caches', {
    open: async () => ({
      match: async (u: string) => speicher.get(u),
      put: async (u: string, r: Response) => {
        if (voll) throw new DOMException('voll', 'QuotaExceededError');
        speicher.set(u, r);
      },
      delete: async (u: string) => speicher.delete(u),
      keys: async () => [...speicher.keys()].map((url) => ({ url })),
    }),
  });
  vi.stubGlobal('fetch', async (u: string) => {
    geholt.push(u);
    return new Response('ton', { headers: { 'content-type': 'audio/mpeg' } });
  });
  fach('Weltall', 3, { schule: false });
  fach('Chemie', 4, { aufgenommen: 2 });
  fach('Noch stumm', 2, { aufgenommen: 0 });
  await pruefeStand();
});

describe('Für unterwegs laden', () => {
  it('bietet je Fach an, was aufgenommen ist: Schule zuerst, Archiv und andere Stimmen nicht', () => {
    expect(pakete('hyunsu').map((p) => [p.name, p.dateien.length, megabyte(p.dateien)])).toEqual([['Chemie', 2, 4], ['Weltall', 3, 6]]);
    expect(pakete('tanja')).toEqual([]);
    upsert('nodes', { ...state.nodes['Weltall-0'], archived: true });
    expect(finde('Weltall').dateien.length).toBe(2);
    upsert('nodes', { ...state.nodes['Weltall-0'], archived: false });
  });

  it('lädt nur das angetippte Fach, mehrere nacheinander, und holt nichts doppelt', async () => {
    const [chemie, weltall] = [finde('Chemie'), finde('Weltall')];
    const erstes = ladePaket(chemie);
    void ladePaket(weltall);
    void ladePaket(weltall); // doppelt getippt
    expect(ladeStand().schlange.map((p) => p.name)).toEqual(['Chemie', 'Weltall']);
    await erstes;
    expect(ladeStand()).toMatchObject({ schlange: [], fehler: false });
    expect([...speicher.keys()]).toEqual([...chemie.dateien, ...weltall.dateien].map((d) => d.url));
    expect(chemie.dateien.every((d) => ladeStand().da.has(d.url))).toBe(true);
    const n = geholt.length;
    await ladePaket(chemie);
    expect(geholt.length).toBe(n);
  });

  it('meldet einen Fehler, wenn das Internet weg oder das Gerät voll ist, und macht danach dort weiter', async () => {
    const weltall = finde('Weltall');
    const netz = globalThis.fetch;
    let uebrig = 1;
    vi.stubGlobal('fetch', async (u: string) => (uebrig-- > 0 ? netz(u) : Promise.reject(new TypeError('kein Netz'))));
    await ladePaket(weltall);
    expect(ladeStand()).toMatchObject({ schlange: [], fehler: true });
    expect(weltall.dateien.filter((d) => ladeStand().da.has(d.url)).length).toBe(1);

    vi.stubGlobal('fetch', netz);
    voll = true;
    await ladePaket(weltall);
    expect(ladeStand().fehler).toBe(true);
    expect(weltall.dateien.filter((d) => ladeStand().da.has(d.url)).length).toBe(1);

    voll = false;
    await ladePaket(weltall);
    expect(ladeStand().fehler).toBe(false);
    expect(weltall.dateien.every((d) => ladeStand().da.has(d.url))).toBe(true);
  });

  it('räumt Dateien zu altem Stoff weg', async () => {
    speicher.set(`${ORT}stimmen/hyunsu/alt.mp3`, new Response('alt'));
    await ladePaket(finde('Chemie'));
    await pruefeStand();
    expect(speicher.has(`${ORT}stimmen/hyunsu/alt.mp3`)).toBe(false);
    expect(ladeStand().da.size).toBe(2);
  });
});
