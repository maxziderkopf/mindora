// Einsprechen (scripts/stimmen.py) mit einer Attrappe des Sprachdienstes: Es soll zügig gehen, und nichts Fertiges darf verloren gehen.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const python = ['python', 'python3'].find((p) => spawnSync(p, ['-c', 'import asyncio; asyncio.timeout']).status === 0);
const ordner: string[] = [];
afterAll(() => ordner.forEach((o) => fs.rmSync(o, { recursive: true, force: true })));

const satz = (l: number, s: number) => `Lektion ${l} Satz ${s} ${'erzählt etwas über den Stoff und '.repeat(8)}hört auf.`;
const lektion = (l: number, saetze = 9) => Array.from({ length: saetze }, (_, s) => satz(l, s));

async function einsprechen(lektionen: string[][], { minuten = '', vorher = 'pass' } = {}) {
  const o = fs.mkdtempSync(path.join(os.tmpdir(), 'einsprechen-'));
  ordner.push(o);
  const auftraege = lektionen.map((texte, i) => ({ dienst: 'Attrappe', datei: path.join(o, `${i}.mp3`), texte }));
  const start = `import sys, asyncio; sys.path[:0] = ['scripts', 'tests/fixtures']; import stimmen; ${vorher}; asyncio.run(stimmen.main())`;
  const env = { ...process.env, PYTHONUTF8: '1', PYTHONDONTWRITEBYTECODE: '1', MINUTEN: minuten, PROTOKOLL: path.join(o, 'protokoll'), TMPDIR: o, TEMP: o, TMP: o };
  const lauf = spawn(python!, ['-c', start], { env });
  lauf.stdin.end(JSON.stringify(auftraege));
  let [aus, meldung] = ['', ''];
  lauf.stdout.setEncoding('utf8').on('data', (d) => (aus += d));
  lauf.stderr.setEncoding('utf8').on('data', (d) => (meldung += d));
  expect([await new Promise((r) => lauf.on('close', r)), meldung]).toEqual([0, '']);
  const zeilen = aus.trim().split('\n').filter(Boolean).map((z) => JSON.parse(z) as { nr: number; zeiten?: number[]; fehler?: string });
  const anfragen = fs.readFileSync(path.join(o, 'protokoll'), 'utf8').trim().split('\n');
  return { zeilen, anfragen, dateien: fs.readdirSync(o).filter((f) => /mp3/.test(f)), groesse: (nr: number) => fs.statSync(path.join(o, `${nr}.mp3`)).size };
}

describe.skipIf(!python).concurrent('Einsprechen', () => {
  it('stellt mehrere Anfragen gleichzeitig und macht die Lektionen der Reihe nach fertig', async () => {
    const { zeilen, anfragen, groesse } = await einsprechen(Array.from({ length: 12 }, (_, l) => lektion(l)));
    const hoechstens = Math.max(...anfragen.map((z) => parseInt(z)));
    expect(hoechstens).toBeGreaterThan(3);
    expect(hoechstens).toBeLessThanOrEqual(6);
    expect(zeilen.length).toBe(12);
    zeilen.forEach(({ nr, zeiten }, i) => {
      expect(Math.abs(nr - i)).toBeLessThan(4);
      expect(zeiten!.length).toBe(10);
      zeiten!.forEach((z, j) => j && expect(z).toBeGreaterThan(zeiten![j - 1]));
      expect(groesse(nr)).toBe(zeiten!.at(-1)! * 6);
    });
  });

  it('hört auf, wenn die Zeit um ist, und behält alles, was fertig ist', async () => {
    const { zeilen, dateien } = await einsprechen(Array.from({ length: 60 }, (_, l) => lektion(l)), { minuten: '0.03' });
    expect(zeilen.length).toBeGreaterThan(0);
    expect(zeilen.length).toBeLessThan(60);
    expect(zeilen.every((z) => z.zeiten)).toBe(true);
    expect(dateien.sort()).toEqual(zeilen.map((z) => `${z.nr}.mp3`).sort());
  });

  it('wartet, solange Ton kommt, und versucht es bei Stillstand noch einmal', async () => {
    const { zeilen, anfragen } = await einsprechen([lektion(0, 3), ['Dieser Satz hängt beim ersten Mal.']], { vorher: 'stimmen.GEDULD = 0.25; stimmen.ERNEUT = 0.05' });
    expect(zeilen.map((z) => z.nr).sort()).toEqual([0, 1]);
    expect(zeilen.every((z) => z.zeiten)).toBe(true);
    expect(anfragen.length).toBe(3); // die langsame Lektion brauchte nur einen Versuch, die hängende zwei
  });
});
