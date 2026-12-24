// Natürliche Stimmen: Tondateien passen zum Text, Satzanfänge laufen vorwärts, geänderter Text fällt auf die Gerätestimme zurück.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import PLAN_JSON from '../src/content/stimmen.json';
import { CATALOG } from '../src/content/catalog';
import { STIMMEN, textPruefsumme, vorleseTexte } from '../src/lib/stimmen';

const PLAN = PLAN_JSON as Record<string, Record<string, number[]>>;

describe('Vorlesestimmen', () => {
  it('jede eingetragene Tondatei ist da und so lang wie angegeben', () => {
    for (const [summe, stimmen] of Object.entries(PLAN)) {
      for (const [id, zeiten] of Object.entries(stimmen)) {
        expect(STIMMEN.some((s) => s.id === id), id).toBe(true);
        expect(fs.statSync(`public/stimmen/${id}/${summe}.mp3`).size).toBe(zeiten.at(-1)! * 6); // 48 kbit/s
      }
    }
  });

  it('Satzanfänge laufen vorwärts und passen zur Zahl der Sätze', async () => {
    for (const p of CATALOG) {
      const pack = await p.load();
      for (const n of pack.nodes.filter((x) => x.blocks.length)) {
        const texte = vorleseTexte(n, pack.subject.lang ?? 'de-DE');
        // Neuer Stoff (z. B. vom Handy) darf noch ohne Tondatei sein, dann liest die Gerätestimme.
        for (const zeiten of Object.values(PLAN[textPruefsumme(texte.map((t) => t.text))] ?? {})) {
          expect(zeiten.length).toBe(texte.length + 1);
          zeiten.forEach((z, i) => i && expect(z).toBeGreaterThanOrEqual(zeiten[i - 1]));
        }
      }
    }
  });

  it('die Prüfsumme ändert sich mit dem Text', () => {
    expect(textPruefsumme(['Jambus', 'Trochäus'])).toBe(textPruefsumme(['Jambus', 'Trochäus']));
    expect(textPruefsumme(['Jambus', 'Trochäus'])).not.toBe(textPruefsumme(['Jambus', 'Trochaeus']));
  });
});
