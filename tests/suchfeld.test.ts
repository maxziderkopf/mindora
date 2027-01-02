// Suchfeld: findet Themen und Wörter schon beim Tippen und führt genau zu der Zeile, die in der Liste steht.
import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/db', () => ({ put: async () => {}, putMany: async () => {}, delMany: async () => {} }));

import { baueThema } from '../scripts/inhalte.mjs';
import { fundstelle, suche } from '../src/lib/suchfeld';
import { installPack, state, upsert } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const leeren = () => { for (const c of ['subjects', 'nodes', 'cards', 'questions'] as const) for (const id of Object.keys(state[c])) delete state[c][id]; };
const fach = (id: string, name: string, order: number, lang?: string) => upsert('subjects', { id, name, order, lang, icon: 'book', color: '#fff' });
let platz = 0;
const kapitel = (subjectId: string, id: string, title: string, parentId: string | null = null, blocks: object[] = []) =>
  upsert('nodes', { id, subjectId, parentId, title, order: platz++, blocks: blocks.map((b, i) => ({ id: `${id}-b${i}`, ...b })) });

/** Titel der Treffer in der Reihenfolge, in der sie in der Liste stehen */
const titel = (eingabe: string) => suche(eingabe)?.treffer.map((t) => t.titel);
/** Die Zeile im Kapitel, zu der ein Treffer führt */
const zeile = (id: string, eingabe: string) => {
  const s = fundstelle(id, eingabe)?.stelle;
  const b = state.nodes[id].blocks.find((x) => x.id === s?.block);
  return b && (s!.zeile !== undefined && 'items' in b ? b.items[s!.zeile] : 'text' in b ? b.text : b.type);
};

beforeEach(() => {
  leeren();
  fach('sp', 'Spanisch', 0, 'es-ES');
  kapitel('sp', 'fiesta', 'Vokabeln – Fiesta');
  kapitel('sp', 'einstieg', 'Einstieg', 'fiesta', [{ type: 'heading', text: 'Wörter' }, { type: 'list', items: ['**beber algo** – etw. trinken', '**la cebolla** – die Zwiebel', '**el café** – der Kaffee', '**la música** – die Musik'] }]);
  fach('geld', 'Fürs echte Leben', 1, 'de-DE');
  kapitel('geld', 'bank', 'Bank und Konto');
  kapitel('geld', 'konto', 'Welches Konto wofür', 'bank', [
    { type: 'text', text: 'Je länger die Bank dein Geld fest hat, desto mehr Zinsen zahlt sie dir am Ende des Jahres. Willst du jederzeit an dein Geld, bekommst du wenig oder nichts.' },
    { type: 'text', text: 'Schreib eine E-Mail oder geh in die Filiale in deiner Straße.' },
    { type: 'deeper', title: 'Quellen', text: 'Bundesbank' },
  ]);
  kapitel('geld', 'zinsen', 'Zinsen und Inflation', 'bank', [{ type: 'text', text: 'Der Leitzins steht in der Zeitung.' }, { type: 'text', text: 'Ein Preis ist, was du zahlst.' }]);
  kapitel('geld', 'sommer', 'Essen im Sommer', 'bank', [{ type: 'svg', svg: '<svg><text x="1">Eis</text></svg>', caption: 'Ein Becher' }, { type: 'text', text: 'Im Sommer schmeckt Eis.' }]);
});

describe('Suchfeld', () => {
  it('findet schon beim Tippen und egal, wie man es schreibt', () => {
    for (const s of ['zwieb', 'ZWIEBEL', 'cebolla', 'cafe', 'Café', 'musica', 'la cebolla']) expect(titel(s), s).toEqual(['Einstieg']);
    for (const s of ['strasse', 'Straße', 'stras', 'email', 'e-mail']) expect(titel(s), s).toEqual(['Welches Konto wofür']);
  });

  it('wartet auf das zweite Zeichen und stürzt bei Sonderzeichen nicht ab', () => {
    for (const s of ['', ' ', 'z', ' z ', '(', '??', '🇪🇸']) expect(suche(s), s).toBeNull();
    for (const s of ['zins(', '[a', 'c++', '.*', 'a\\', '$&', '100%']) expect(() => suche(s), s).not.toThrow();
    expect(suche('xyzqw')).toMatchObject({ gesamt: 0, treffer: [] });
  });

  it('stellt Titel nach oben und führt sonst genau zur Zeile', () => {
    expect(titel('zinsen')).toEqual(['Zinsen und Inflation', 'Welches Konto wofür']);
    const [oben, unten] = suche('zinsen')!.treffer;
    expect(oben).toMatchObject({ text: undefined, wo: 'Fürs echte Leben · Bank und Konto', adresse: '/learn/zinsen?suche=zinsen' });
    expect(fundstelle('zinsen', 'zinsen')).toBeUndefined();
    expect(unten.text).toBe('… fest hat, desto mehr Zinsen zahlt sie dir am Ende des Jahres. Willst du jederzeit an dein …');
    expect(zeile('konto', 'zinsen')).toContain('mehr Zinsen zahlt');
    expect(zeile('einstieg', 'trinken')).toBe('**beber algo** – etw. trinken');
    expect(zeile('konto', 'email')).toContain('E-Mail');
  });

  it('findet auch Fächer und Themen', () => {
    expect(suche('spanisch')!.treffer[0]).toMatchObject({ titel: 'Spanisch', adresse: '/subject/sp?suche=spanisch' });
    expect(suche('bank')!.treffer[0]).toMatchObject({ titel: 'Bank und Konto', wo: 'Fürs echte Leben · 3 Kapitel', adresse: '/topic/bank?suche=bank' });
  });

  it('versteht mehrere Wörter, auch aus Fach und Thema, und überhört Füllwörter', () => {
    expect(titel('spanisch trinken')).toEqual(['Einstieg']);
    expect(zeile('einstieg', 'spanisch trinken')).toContain('beber');
    expect(titel('was ist die inflation')).toEqual(['Zinsen und Inflation']);
    expect(titel('zwiebel xyzqw')).toEqual(['Einstieg']);
  });

  it('stellt Vokabeln gleich nach den Titeln, in beide Richtungen', () => {
    upsert('nodes', { id: 'konto', blocks: [{ id: 'x', type: 'text', text: 'Musik hören. Gute Musik.\nNoch mehr **Musik**.' }, { id: 'y', type: 'list', items: ['**Musik** – schön'] }] });
    expect(titel('musik')).toEqual(['Einstieg', 'Welches Konto wofür']);
    kapitel('geld', 'musik', 'Musik machen');
    expect(titel('musik')).toEqual(['Musik machen', 'Einstieg', 'Welches Konto wofür']);
    expect(suche('beber')!.treffer[0].text).toBe('beber algo – etw. trinken');
  });

  it('findet mit der Mehrzahl auch die Einzahl', () => {
    expect(titel('zwiebeln')).toEqual(['Einstieg']);
    expect(titel('preise')).toEqual(['Zinsen und Inflation']);
  });

  it('zeigt ganze Wörter vor Wortteilen und Sätze vor Zeichnungen', () => {
    expect(titel('eis')).toEqual(['Essen im Sommer', 'Zinsen und Inflation']);
    expect(zeile('sommer', 'eis')).toBe('Im Sommer schmeckt Eis.');
    expect(zeile('sommer', 'becher')).toBe('svg');
    expect(titel('ei')![0]).toBe('Einstieg');
  });

  it('findet Wörter, die nur auf Karten oder in Fragen stehen, aber keine falschen Antworten und keine Quellen', () => {
    upsert('cards', { id: 'k', nodeId: 'konto', front: 'Festgeld', back: 'mehr Zinsen, Geld liegt fest' });
    upsert('questions', { id: 'f', nodeId: 'konto', type: 'single', prompt: 'Womit zahlst du?', options: ['Girocard', 'Muscheln'], correct: [0], explanation: 'Plastik.' });
    expect(suche('festgeld')!.treffer).toMatchObject([{ titel: 'Welches Konto wofür', text: 'Festgeld → mehr Zinsen, Geld liegt fest' }]);
    expect(zeile('konto', 'festgeld')).toContain('mehr Zinsen zahlt');
    expect(suche('girocard')!.treffer[0].text).toBe('Womit zahlst du? → Girocard Plastik.');
    expect(titel('muscheln')).toEqual([]);
    expect(titel('bundesbank')).toEqual([]);
  });

  it('stellt Themen aus dem Archiv ans Ende', () => {
    kapitel('sp', 'alt', 'Zinsen auf Spanisch');
    upsert('nodes', { id: 'alt', archived: true });
    expect(titel('zinsen')).toEqual(['Zinsen und Inflation', 'Welches Konto wofür', 'Zinsen auf Spanisch']);
    expect(suche('zinsen')!.treffer[2].wo).toBe('Spanisch · im Archiv');
  });

  /** Geprüft wird die Suche, nicht der Stoff: Ein ungewöhnlicher Titel in neuem Stoff darf das Veröffentlichen nicht aufhalten. */
  const fastAlle = (alle: unknown[], falsch: string[]) => expect(falsch.length, falsch.join(' | ')).toBeLessThanOrEqual(alle.length * 0.05);

  it('findet im echten Lernstoff die Kapitel über ihren Titel und die Vokabeln in ihrer Zeile', () => {
    leeren();
    const ordner = path.join(import.meta.dirname, '../inhalte');
    for (const e of fs.readdirSync(ordner, { withFileTypes: true }).filter((x) => x.isDirectory() && !/^[._]/.test(x.name))) {
      installPack(baueThema(path.join(ordner, e.name)) as ContentPack);
    }
    const nodes = Object.values(state.nodes);
    // Höchstens 200 Titel, sonst dauert der Test bei viel Stoff zu lange
    const probe = nodes.filter((_, i) => i % Math.ceil(nodes.length / 200) === 0);
    fastAlle(probe, probe.map((n) => n.title).filter((t) => suche(t)?.treffer[0]?.titel !== t));
    const vokabeln: string[] = [];
    const falsch: string[] = [];
    for (const n of nodes.filter((x) => state.subjects[x.subjectId].lang?.startsWith('es')))
      for (const b of n.blocks) if (b.type === 'list') for (const z of b.items) {
        const wort = /^\*\*(.+?)\*\*.* – /.exec(z)?.[1];
        if (!wort) continue;
        vokabeln.push(wort);
        const da = zeile(n.id, wort) ?? '';
        if (!(da.startsWith(`**${wort}**`) && da.includes(' – '))) falsch.push(`${wort} → ${da}`);
      }
    fastAlle(vokabeln, falsch);
  });
});
