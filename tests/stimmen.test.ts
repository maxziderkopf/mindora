// Natürliche Stimmen: Tondateien passen zum Text, Satzanfänge laufen vorwärts, geänderter Text fällt auf die Gerätestimme zurück.
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import PLAN_JSON from '../src/content/stimmen.json';
import { CATALOG } from '../src/content/catalog';
import { lektionTeile, teile, wortlisten } from '../src/lib/sprachen';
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

describe('Gemischte Sätze in Spanisch', () => {
  const l = wortlisten([
    { front: '🇪🇸 la bebida', back: '🇩🇪 das Getränk\nCarlos compra las bebidas. – Carlos kauft die Getränke.' },
    { front: '🇩🇪 etw. (hinein)legen', back: '🇪🇸 poner (-g-) algo' },
    { front: '🇪🇸 ayudar a alguien', back: '🇩🇪 jdm helfen' },
  ]);
  const kurz = (satz: string) => teile(satz, l).map((t) => `${t.lang}: ${t.text}`);

  it('trennt Spanisch und Deutsch', () => {
    expect(kurz('la bebida – das Getränk')).toEqual(['es: la bebida', 'de: das Getränk']);
    expect(kurz('hay que und tener que')).toEqual(['es: hay que', 'de: und', 'es: tener que']);
    expect(kurz('Beispiel: la bebida. ¿Carlos compra las bebidas?')).toEqual(['de: Beispiel:', 'es: la bebida. ¿Carlos compra las bebidas?']);
    expect(kurz('Achtung: el agua ist weiblich, obwohl „el“ davorsteht.')).toEqual(['de: Achtung:', 'es: el agua', 'de: ist weiblich, obwohl', 'es: el', 'de: davorsteht.']);
    expect(kurz('Carlos kauft die Getränke.')).toEqual(['de: Carlos kauft die Getränke.']);
    expect(kurz('1492')).toEqual(['de: 1492']);
    expect(kurz('volver – zurückkehren')).toEqual(['es: volver', 'de: zurückkehren']); // steht in keiner Wortliste
    expect(kurz('klein – pequeño')).toEqual(['de: klein', 'es: pequeño']);
    expect(kurz('wichtig – nicht vergessen')).toEqual(['de: wichtig – nicht vergessen']);
    expect(kurz('…')).toEqual([]);
  });

  it('macht Kurzformen und Zeichen hörbar', () => {
    expect(kurz('poner (-g-) algo – etw. (hinein)legen')).toEqual(['es: poner algo', 'de: etwas hineinlegen']);
    expect(kurz('ayudar a alguien con algo / a hacer algo – jdm helfen')).toEqual(['es: ayudar a alguien con algo, a hacer algo', 'de: jemandem helfen']);
    expect(kurz('necesario, -a – notwendig')).toEqual(['es: necesario, necesaria', 'de: notwendig']);
    expect(kurz('hay que + Infinitiv = man muss')).toEqual(['es: hay que', 'de: plus Infinitiv heißt man muss']);
  });

  it('lernt unbekannte Formen aus der übrigen Lektion', () => {
    const [satz] = lektionTeile(['Die Formen vengo und vienes sind unregelmäßig.', 'Unregelmäßig → vengo, vienes, organicé'], l);
    expect(satz.map((t) => t.text)).toEqual(['Die Formen', 'vengo', 'und', 'vienes', 'sind unregelmäßig.']);
  });

  // Bewusst nur das Nötigste: Neuer Stoff vom Handy darf nicht an einem ungewohnten Zeichen scheitern.
  it('kommt mit allen echten Lektionen zurecht', async () => {
    for (const p of CATALOG) {
      const pack = await p.load();
      if (!pack.subject.lang?.startsWith('es')) continue;
      for (const n of pack.nodes.filter((x) => x.blocks.length)) {
        const texte = vorleseTexte(n, pack.subject.lang).map((t) => t.text);
        const saetze = lektionTeile(texte, wortlisten(pack.cards));
        expect(saetze.length).toBe(texte.length);
        for (const t of saetze.flat()) expect(t.text).toMatch(/[\p{L}\d]/u);
      }
    }
  });
});
