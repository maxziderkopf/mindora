// Reihenfolge im Kapitel: Der Gerätespeicher gibt alles nach Kennung sortiert zurück, die App soll trotzdem dem Lernstoff folgen.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// Das Quiz fragt schon beim Laden nach Adresse und Fenster des Browsers
vi.hoisted(() => Object.assign(globalThis, { window: globalThis, location: { hash: '' }, addEventListener: () => {} }));

// Ersatz für IndexedDB, sortiert beim Lesen genauso
const speicher = vi.hoisted(() => new Map<string, Map<string, any>>());
vi.mock('../src/lib/db', () => {
  const fach = (s: string) => speicher.get(s) ?? speicher.set(s, new Map()).get(s)!;
  return {
    getAll: async (s: string) => [...fach(s).values()].sort((a, b) => (a.id < b.id ? -1 : 1)),
    get: async (s: string, k: string) => fach(s).get(k),
    put: async (s: string, v: any) => void fach(s).set(v.id, v),
    putMany: async (s: string, l: any[]) => l.forEach((v) => fach(s).set(v.id, v)),
    delMany: async (s: string, l: string[]) => l.forEach((k) => fach(s).delete(k)),
  };
});

import { baueThema } from '../scripts/inhalte.mjs';
import { selectQuestions } from '../src/features/Quiz';
import { installPack, loadState, state } from '../src/lib/store';
import type { ContentPack } from '../src/lib/types';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mindora-'));
const thema = (fragen: string[]) => {
  fs.mkdirSync(path.join(tmp, 'Bio'), { recursive: true });
  const f = fragen.map((frage) => `  ${JSON.stringify({ frage, wahr: true, erklaerung: 'Ja.' })}`).join(',\n');
  const k = fragen.map((frage) => `${frage} :: Antwort`).join('\n');
  fs.writeFileSync(path.join(tmp, 'Bio', '01 Zelle.md'), `# Zelle\nText.\n\n\`\`\`fragen\n[\n${f}\n]\n\`\`\`\n\n\`\`\`karten\n${k}\n\`\`\`\n`);
  return baueThema(path.join(tmp, 'Bio')) as ContentPack;
};

describe('Reihenfolge im Kapitel', () => {
  it('bleibt nach einem Neustart wie im Lernstoff, auch wenn eine Frage später dazukommt', async () => {
    const reihe = () => selectQuestions('all', { mode: 'all', diff: 0, count: 0 }).map((q) => q.prompt);
    const alt = ['Zellen haben eine Hülle.', 'Der Kern enthält DNA.', 'Alle Pflanzen haben Zellen.', 'Mitochondrien liefern Energie.', 'Bakterien haben keinen Kern.'];
    installPack(thema(alt));
    expect(reihe()).toEqual(alt);
    await loadState();
    expect(reihe()).toEqual(alt);
    expect(Object.values(state.cards).map((c) => c.front)).toEqual(alt);

    const neu = [alt[0], 'Ribosomen bauen Eiweiße.', ...alt.slice(1)];
    installPack(thema(neu));
    await loadState();
    expect(reihe()).toEqual(neu);
    expect(Object.values(state.cards).map((c) => c.front)).toEqual(neu);
    fs.rmSync(tmp, { recursive: true });
  });
});
