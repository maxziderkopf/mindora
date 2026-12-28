// Version 2: Originalseiten, Zuordnung zu Kapiteln, das Archiv und der Schalter „Nur Schulfächer“.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { baueThema } from '../scripts/inhalte.mjs';
import { baueSeiten } from '../scripts/seiten.mjs';
import { pagesFor } from '../src/lib/pages';
import { allStats, nextStep, schoolStats } from '../src/lib/progress';
import { installPack, scopeLabel, scopeNodeIds, state, upsert } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

describe('Originalseiten', () => {
  it('werden offen abgelegt, Kapiteln zugeordnet und beim Entfernen aufgeräumt', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const thema = path.join(tmp, 'inhalte', 'Bio', '01 Zelle');
    fs.mkdirSync(path.join(thema, '_seiten'), { recursive: true });
    fs.writeFileSync(path.join(thema, '_seiten', '01 Blatt A.pdf'), '%PDF-A');
    fs.writeFileSync(path.join(thema, '_seiten', '02 Blatt B.pdf'), '%PDF-B');
    fs.writeFileSync(path.join(thema, '01 Kern.md'), '---\nseiten: 2\n---\n# Kern\nText.');
    fs.writeFileSync(path.join(thema, '02 Wand.md'), '# Wand\nText.');
    const opt = { quelle: path.join(tmp, 'inhalte'), ziel: path.join(tmp, 'seiten'), log: () => {} };
    await baueSeiten(opt);
    const dateien = () => fs.readdirSync(opt.ziel).filter((f) => f.endsWith('.pdf')).sort();
    const erste = dateien();
    expect(erste).toHaveLength(2);
    expect(erste.map((f) => fs.readFileSync(path.join(opt.ziel, f), 'utf8')).sort()).toEqual(['%PDF-A', '%PDF-B']);

    const pack = baueThema(path.join(tmp, 'inhalte', 'Bio')) as ContentPack;
    expect(pack.pages!.map((p) => p.title)).toEqual(['Blatt A', 'Blatt B']);
    expect(pack.nodes.find((n) => n.title === 'Kern')!.pageIds).toEqual([pack.pages![1].id]);
    installPack(pack);
    const id = (t: string) => pack.nodes.find((n) => n.title === t)!.id;
    expect(pagesFor(id('Kern')).pages.map((p) => p.title)).toEqual(['Blatt B']);
    expect(pagesFor(id('Wand'))).toMatchObject({ own: false, pages: [{ title: 'Blatt A' }, { title: 'Blatt B' }] });

    // Zweiter Lauf ändert nichts, eine entfernte Seite verschwindet überall
    await baueSeiten(opt);
    expect(dateien()).toEqual(erste);
    fs.rmSync(path.join(thema, '_seiten', '01 Blatt A.pdf'));
    await baueSeiten(opt);
    expect(dateien()).toHaveLength(1);
    fs.writeFileSync(path.join(thema, '01 Kern.md'), '# Kern\nText.');
    installPack(baueThema(path.join(tmp, 'inhalte', 'Bio')) as ContentPack);
    expect(pagesFor(id('Kern')).pages.map((p) => p.title)).toEqual(['Blatt B']);
    expect(Object.values(state.materials).filter((m) => m.remote)).toHaveLength(1);
    fs.rmSync(tmp, { recursive: true });
  });

  it('lassen sich auf einem anderen Rechner ergänzen, ohne vorhandene zu verlieren', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const seiten = path.join(tmp, 'inhalte', 'Bio', '01 Zelle', '_seiten');
    fs.mkdirSync(seiten, { recursive: true });
    fs.writeFileSync(path.join(seiten, '01 Blatt A.pdf'), 'A');
    const opt = { quelle: path.join(tmp, 'inhalte'), ziel: path.join(tmp, 'seiten'), log: () => {} };
    await baueSeiten(opt);

    // Frische Kopie wie in der Cloud: keine Originale vorhanden
    fs.rmSync(seiten, { recursive: true });
    fs.mkdirSync(seiten);
    fs.writeFileSync(path.join(seiten, '01 Anderes.pdf'), 'X');
    await expect(baueSeiten(opt)).rejects.toThrow(/Seite 1 gibt es schon/);
    fs.renameSync(path.join(seiten, '01 Anderes.pdf'), path.join(seiten, '02 Blatt B.pdf'));
    await baueSeiten(opt);

    const liste = JSON.parse(fs.readFileSync(path.join(seiten, '..', 'seiten.json'), 'utf8'));
    expect(liste.map((x: any) => x.titel)).toEqual(['Blatt A', 'Blatt B']);
    const inhalt = liste.map((x: any) => fs.readFileSync(path.join(opt.ziel, x.datei), 'utf8'));
    expect(inhalt).toEqual(['A', 'X']);
    fs.rmSync(tmp, { recursive: true });
  });

  it('meldet eine Seitennummer, die es nicht gibt', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    fs.writeFileSync(path.join(tmp, '01 A.md'), '---\nseiten: 3\n---\nText.');
    expect(() => baueThema(tmp)).toThrow(/Originalseite 3 gibt es nicht/);
    fs.rmSync(tmp, { recursive: true });
  });
});

describe('Archiv', () => {
  beforeEach(() => {
    upsert('subjects', { id: 'f', name: 'Fach', icon: 'book', color: '#4d8dff', order: 0 });
    for (const t of ['alt', 'neu']) {
      upsert('nodes', { id: t, subjectId: 'f', parentId: null, title: t, order: 1, blocks: [], archived: false });
      upsert('nodes', { id: `${t}-k`, subjectId: 'f', parentId: t, title: `${t} Kapitel`, order: 1, blocks: [{ id: `${t}-b`, type: 'text', text: 'x' }] });
      upsert('questions', { id: `${t}-q`, nodeId: `${t}-k`, type: 'truefalse', prompt: 'Frage?', correct: [1], difficulty: 1 });
    }
  });
  it('archivierte Themen zählen nirgends mit, bleiben aber selbst übbar', () => {
    const vorher = allStats().questions;
    state.profile.lastPosition = { route: '/learn/alt-k', label: '', nodeId: 'alt-k', ts: 1 };
    expect(nextStep()?.route).toBe('/learn/alt-k');
    upsert('nodes', { ...state.nodes.alt, archived: true });
    expect(allStats().questions).toBe(vorher - 1);
    expect(scopeNodeIds('all')).not.toContain('alt-k');
    expect(scopeNodeIds('f')).toEqual(['neu', 'neu-k']);
    expect(scopeNodeIds('alt')).toContain('alt-k');
    expect(nextStep()?.route).not.toBe('/learn/alt-k');
    upsert('nodes', { ...state.nodes.alt, archived: false });
    expect(allStats().questions).toBe(vorher);
  });
});

describe('Thema aktualisieren', () => {
  it('übernimmt die neue Fassung ganz und behält nur, was auf dem Gerät entstanden ist', () => {
    const paket = (extra: object, nodeExtra: object) =>
      ({
        id: 't-akt', version: 1, subject: { id: 'akt', name: 'akt', icon: 'book', color: '#4d8dff' },
        nodes: [{ id: 'akt-k', subjectId: 'akt', parentId: null, title: 'Kapitel', order: 1, blocks: [], ...nodeExtra }],
        questions: [{ id: 'akt-q', nodeId: 'akt-k', type: 'input', prompt: 'Wie viel?', answers: ['5'], explanation: '', difficulty: 1, ...extra }],
        cards: [{ id: 'akt-c', nodeId: 'akt-k', front: 'a', back: 'b' }], exercises: [],
      }) as ContentPack;
    installPack(paket({ answerMode: 'number', tolerance: 2, code: 'x = 1' }, { pageIds: ['weg'] }));
    const angelegt = state.nodes['akt-k'].createdAt;
    upsert('nodes', { ...state.nodes['akt-k'], favorite: true });
    upsert('cards', { ...state.cards['akt-c'], srs: { ...state.cards['akt-c'].srs, reps: 3 } });
    installPack(paket({ answerMode: 'number' }, {}));
    expect(state.questions['akt-q']).not.toHaveProperty('tolerance');
    expect(state.questions['akt-q']).not.toHaveProperty('code');
    expect(state.nodes['akt-k']).not.toHaveProperty('pageIds');
    expect(state.nodes['akt-k']).toMatchObject({ favorite: true, createdAt: angelegt, packId: 't-akt' });
    expect(state.cards['akt-c'].srs.reps).toBe(3);
  });
});

describe('Nur Schulfächer', () => {
  const paket = (id: string, schule?: false) =>
    ({
      id: `t-${id}`, version: 1, subject: { id, name: id, icon: 'book', color: '#4d8dff', ...(schule === false ? { schule } : {}) },
      nodes: [{ id: `${id}-k`, subjectId: id, parentId: null, title: 'Kapitel', order: 1, blocks: [] }],
      questions: [{ id: `${id}-q`, nodeId: `${id}-k`, type: 'truefalse', prompt: 'Frage?', correct: [1], explanation: '', difficulty: 1 }],
      cards: [{ id: `${id}-c`, nodeId: `${id}-k`, front: 'a', back: 'b' }], exercises: [],
    }) as ContentPack;

  it('lässt Fächer weg, die nicht zur Schule gehören; „all“ bleibt alles', () => {
    const vorher = { schule: schoolStats().questions, all: allStats().questions };
    installPack(paket('chemie'));
    installPack(paket('weltall', false));
    expect(scopeNodeIds('schule')).toContain('chemie-k');
    expect(scopeNodeIds('schule')).not.toContain('weltall-k');
    expect(scopeNodeIds('all')).toContain('weltall-k');
    expect(scopeLabel('schule')).toBe('Schulfächer');
    expect(schoolStats()).toMatchObject({ questions: vorher.schule + 1 });
    expect(allStats().questions).toBe(vorher.all + 2);
    // selbst angelegte Fächer haben keine Angabe und zählen als Schulfach
    upsert('subjects', { id: 'eigenes', name: 'Eigenes', icon: 'book', color: '#4d8dff', order: 9 });
    upsert('nodes', { id: 'eigenes-k', subjectId: 'eigenes', parentId: null, title: 'x', order: 1, blocks: [] });
    expect(scopeNodeIds('schule')).toContain('eigenes-k');
  });

  it('übernimmt eine geänderte Zuordnung beim Aktualisieren, das Archiv zählt auch hier nicht mit', () => {
    installPack(paket('weltall'));
    expect(scopeNodeIds('schule')).toContain('weltall-k');
    installPack(paket('weltall', false));
    expect(scopeNodeIds('schule')).not.toContain('weltall-k');
    upsert('nodes', { ...state.nodes['chemie-k'], archived: true });
    expect(scopeNodeIds('schule')).not.toContain('chemie-k');
  });
});
