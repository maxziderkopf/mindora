// Passwort beim ersten Öffnen: einmal je Gerät, nach einem neuen Passwort noch einmal.
import { pbkdf2Sync } from 'node:crypto';
import fs from 'node:fs';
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
    clearAll: async () => speicher.clear(),
  };
});
// Zum Testen ein eigenes Passwort statt des echten
const zugang = vi.hoisted(() => ({ salz: 'testsalz', runden: 1000, summe: '' }));
vi.mock('../src/content/passwort.json', () => ({ default: zugang }));

import { istOffen, oeffne } from '../src/lib/passwort';
import { pruefsumme } from '../src/lib/pruefsumme';
import { loadState, resetAll, updateSettings, state } from '../src/lib/store';

const setze = async (passwort: string) => void (zugang.summe = await pruefsumme(passwort, zugang.salz, zugang.runden));

beforeEach(async () => {
  await resetAll();
  await setze('Blauer Würfel 7');
  await loadState();
});

describe('Passwort', () => {
  it('Prüfsumme ist echtes PBKDF2', async () => {
    expect(await pruefsumme('geheim', 'salz', 1000)).toBe(pbkdf2Sync('geheim', 'salz', 1000, 32, 'sha256').toString('hex'));
  });

  it('bleibt bei falschem Passwort zu', async () => {
    expect(istOffen()).toBe(false);
    for (const falsch of ['', 'blauer würfel 7', 'Blauer Würfel', 'Blauer Würfel 77', zugang.summe]) expect(await oeffne(falsch), falsch).toBe(false);
    await loadState();
    expect(istOffen()).toBe(false);
  });

  it('merkt sich das richtige Passwort über einen Neustart', async () => {
    expect(await oeffne('Blauer Würfel 7')).toBe(true);
    expect(istOffen()).toBe(true);
    state.zugang = undefined;
    await loadState();
    expect(istOffen()).toBe(true);
  });

  it('verzeiht ein Leerzeichen am Rand und die andere Schreibweise von „ü“', async () => {
    expect(await oeffne(' Blauer Würfel 7 ')).toBe(true);
    state.zugang = undefined;
    expect(await oeffne('Blauer Würfel 7'.normalize('NFD'))).toBe(true);
  });

  it('fragt nach einem neuen Passwort noch einmal, der Lernstand bleibt', async () => {
    await oeffne('Blauer Würfel 7');
    updateSettings({ name: 'Test' });
    await setze('Roter Kreis 8');
    await loadState();
    expect(istOffen()).toBe(false);
    expect(await oeffne('Blauer Würfel 7')).toBe(false);
    expect(await oeffne('Roter Kreis 8')).toBe(true);
    expect(state.profile.settings.name).toBe('Test');
  });

  it('fragt nach „Alle Daten löschen“ wieder', async () => {
    await oeffne('Blauer Würfel 7');
    await resetAll();
    expect(istOffen()).toBe(false);
  });

  it('die echte Datei ist vollständig, sonst käme niemand mehr hinein', () => {
    const echt = JSON.parse(fs.readFileSync('src/content/passwort.json', 'utf8'));
    if (echt === null) return;
    expect(echt).toEqual({ salz: expect.stringMatching(/^[0-9a-f]{32}$/), runden: 600_000, summe: expect.stringMatching(/^[0-9a-f]{64}$/) });
  });
});
