// Version 2: verschlüsselte Originalseiten, Zuordnung zu Kapiteln und das Archiv.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { baueThema } from '../scripts/inhalte.mjs';
import { baueSeiten, neuerCode, neuesPaar, normCode as normSkript, verschluessele } from '../scripts/seiten.mjs';
import { decryptPage, normCode, openKey, pagesFor } from '../src/lib/pages';
import { allStats, nextStep } from '../src/lib/progress';
import { installPack, scopeNodeIds, state, upsert } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;

describe('Originalseiten', () => {
  it('lassen sich in der App nur mit dem richtigen Code entschlüsseln', async () => {
    const code = neuerCode();
    const paar = neuesPaar(code);
    const geheim = verschluessele(Buffer.from('Seite 1'), paar.oeffentlich);
    expect(geheim.includes('Seite 1')).toBe(false);
    const klar = await decryptPage(ab(geheim), await openKey(paar.privat, code.toLowerCase().replace(/-/g, ' ')));
    expect(Buffer.from(klar).toString()).toBe('Seite 1');
    await expect(openKey(paar.privat, 'AAAA-BBBB-CCCC-DDDD-EEEE')).rejects.toThrow();
    expect(normCode('oi-l')).toBe(normSkript('oi-l'));
  });

  it('werden verschlüsselt abgelegt, Kapiteln zugeordnet und beim Entfernen aufgeräumt', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const thema = path.join(tmp, 'inhalte', 'Bio', '01 Zelle');
    fs.mkdirSync(path.join(thema, '_seiten'), { recursive: true });
    fs.writeFileSync(path.join(thema, '_seiten', '01 Blatt A.pdf'), '%PDF-A');
    fs.writeFileSync(path.join(thema, '_seiten', '02 Blatt B.pdf'), '%PDF-B');
    fs.writeFileSync(path.join(thema, '01 Kern.md'), '---\nseiten: 2\n---\n# Kern\nText.');
    fs.writeFileSync(path.join(thema, '02 Wand.md'), '# Wand\nText.');
    const opt = { quelle: path.join(tmp, 'inhalte'), ziel: path.join(tmp, 'seiten'), codeDatei: path.join(tmp, 'code.txt'), log: () => {} };
    await baueSeiten(opt);
    const bins = () => fs.readdirSync(opt.ziel).filter((f) => f.endsWith('.bin')).sort();
    const erste = bins();
    expect(erste).toHaveLength(2);
    expect(erste.some((f) => fs.readFileSync(path.join(opt.ziel, f)).includes('%PDF'))).toBe(false);

    const pack = baueThema(path.join(tmp, 'inhalte', 'Bio')) as ContentPack;
    expect(pack.pages!.map((p) => p.title)).toEqual(['Blatt A', 'Blatt B']);
    expect(pack.nodes.find((n) => n.title === 'Kern')!.pageIds).toEqual([pack.pages![1].id]);
    installPack(pack);
    const id = (t: string) => pack.nodes.find((n) => n.title === t)!.id;
    expect(pagesFor(id('Kern')).pages.map((p) => p.title)).toEqual(['Blatt B']);
    expect(pagesFor(id('Wand'))).toMatchObject({ own: false, pages: [{ title: 'Blatt A' }, { title: 'Blatt B' }] });

    // Zweiter Lauf ändert nichts, eine entfernte Seite verschwindet überall
    await baueSeiten(opt);
    expect(bins()).toEqual(erste);
    fs.rmSync(path.join(thema, '_seiten', '01 Blatt A.pdf'));
    await baueSeiten(opt);
    expect(bins()).toHaveLength(1);
    fs.writeFileSync(path.join(thema, '01 Kern.md'), '# Kern\nText.');
    installPack(baueThema(path.join(tmp, 'inhalte', 'Bio')) as ContentPack);
    expect(pagesFor(id('Kern')).pages.map((p) => p.title)).toEqual(['Blatt B']);
    expect(Object.values(state.materials).filter((m) => m.remote)).toHaveLength(1);
    fs.rmSync(tmp, { recursive: true });
  });

  it('lassen sich auf einem anderen Rechner ohne Code ergänzen, ohne vorhandene zu verlieren', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
    const seiten = path.join(tmp, 'inhalte', 'Bio', '01 Zelle', '_seiten');
    fs.mkdirSync(seiten, { recursive: true });
    fs.writeFileSync(path.join(seiten, '01 Blatt A.pdf'), 'A');
    const opt = { quelle: path.join(tmp, 'inhalte'), ziel: path.join(tmp, 'seiten'), codeDatei: path.join(tmp, 'code.txt'), log: () => {} };
    await baueSeiten(opt);
    const code = fs.readFileSync(opt.codeDatei, 'utf8').split('\n')[0];

    // Frische Kopie wie in der Cloud: weder Originale noch Code vorhanden
    fs.rmSync(seiten, { recursive: true });
    fs.rmSync(opt.codeDatei);
    fs.mkdirSync(seiten);
    fs.writeFileSync(path.join(seiten, '01 Anderes.pdf'), 'X');
    await expect(baueSeiten(opt)).rejects.toThrow(/Seite 1 gibt es schon/);
    fs.renameSync(path.join(seiten, '01 Anderes.pdf'), path.join(seiten, '02 Blatt B.pdf'));
    await baueSeiten(opt);
    expect(fs.existsSync(opt.codeDatei)).toBe(false);

    const liste = JSON.parse(fs.readFileSync(path.join(seiten, '..', 'seiten.json'), 'utf8'));
    expect(liste.map((x: any) => x.titel)).toEqual(['Blatt A', 'Blatt B']);
    const privat = await openKey(JSON.parse(fs.readFileSync(path.join(opt.ziel, 'schluessel.json'), 'utf8')).privat, code);
    const klar = await Promise.all(liste.map(async (x: any) => Buffer.from(await decryptPage(ab(fs.readFileSync(path.join(opt.ziel, x.datei))), privat)).toString()));
    expect(klar).toEqual(['A', 'X']);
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
