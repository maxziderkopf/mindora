// „Im Kapitel nachlesen“ soll zur richtigen Stelle führen, geprüft am echten Lernstoff.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { baueThema } from '../scripts/inhalte.mjs';
import { findeStelle } from '../src/lib/stelle';
import type { Block, ContentPack, Question } from '../src/lib/types';

const ordner = path.join(import.meta.dirname, '../inhalte');
const packs = fs.readdirSync(ordner, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[._]/.test(e.name)).map((e) => baueThema(path.join(ordner, e.name)) as ContentPack);
const alle = packs.flatMap((p) => p.questions.map((q) => ({ q: q as Question, blocks: p.nodes.find((n) => n.id === q.nodeId)!.blocks })));
const text = (b: Block) => [('title' in b && b.title) || '', ('text' in b && b.text) || '', ...('items' in b ? b.items : []), 'svg' in b ? b.svg : ''].join(' ').replace(/\*\*|==/g, '');
const suche = (anfang: string) => {
  const { q, blocks } = alle.find((x) => x.q.prompt.startsWith(anfang))!;
  const s = findeStelle(blocks, q);
  const b = blocks.find((x) => x.id === s?.block);
  return b && (s!.zeile !== undefined && 'items' in b ? b.items[s!.zeile] : text(b));
};

describe('Stelle im Kapitel', () => {
  it('findet den Absatz oder die Zeile zur Frage', () => {
    expect(suche('Wofür wurde Al Capone')).toContain('Steuerhinterziehung');
    expect(suche('Welches Verfahren arbeitet mit flüssigem Harz')).toMatch(/^\*\*SLA\*\*/);
    expect(suche('Übersetze ins Spanische: 🇩🇪 „die Zwiebel“')).toBe('**la cebolla** – die Zwiebel');
  });

  it('zeigt bei Flaggenfragen die Zeichnung mit den Flaggen', () => {
    expect(suche('Welches Land hat diese Flagge?\n$\\Huge\\text{🇭🇺}$')).toContain('<svg');
  });

  it('bleibt lieber am Anfang, als an eine unsichere Stelle zu springen', () => {
    const q = { type: 'truefalse', prompt: 'Der Himmel ist grün.', correct: [0], explanation: 'Blau.' } as Question;
    expect(findeStelle([{ id: 'a', type: 'text', text: 'Hunde bellen.' }, { id: 'b', type: 'text', text: 'Katzen schlafen.' }], q)).toBeUndefined();
    expect(findeStelle([], q)).toBeUndefined();
  });

  it('trifft im ganzen Lernstoff, wo die Antwort nur an einer Stelle wörtlich steht', () => {
    let richtig = 0;
    let pruefbar = 0;
    for (const { q, blocks } of alle) {
      const antwort = (q.type === 'single' ? q.options![q.correct![0]] : q.type === 'input' ? q.answers![0] : '').replace(/\*\*/g, '').toLowerCase();
      if (antwort.length < 4 || /\p{RI}/u.test(q.prompt + q.options)) continue;
      const orte = blocks.filter((b) => !['summary', 'heading', 'svg'].includes(b.type) && !('title' in b && b.title === 'Quellen') && text(b).toLowerCase().includes(antwort));
      if (orte.length !== 1) continue;
      pruefbar++;
      if (findeStelle(blocks, q)?.block === orte[0].id) richtig++;
    }
    expect(pruefbar).toBeGreaterThan(250);
    expect(richtig / pruefbar).toBeGreaterThan(0.95);
  });
});
