// Natürliche Stimmen: fertige Tondateien für Lektionen (scripts/stimmen.mjs → public/stimmen/ und
// src/content/stimmen.json). Eine Datei gehört über die Prüfsumme genau zu einem Vorlesetext: Ändert sich
// die Lektion, passt die Prüfsumme nicht mehr und die Gerätestimme übernimmt, bis neu erzeugt wurde.
import type { TopicNode } from './types';
import { lessonSegments } from './segments';

export interface Stimme {
  id: string;
  name: string;
  info: string;
  /** Name beim Sprachdienst, nur für scripts/stimmen.mjs. */
  dienst: string;
  /** Um so viele Stufen zu 1,5 dB wird der fremdsprachige Sprecher lauter, damit er zu dieser Stimme passt. */
  ausgleich?: number;
}

export const STIMMEN: Stimme[] = [
  { id: 'hyunsu', name: 'Hyunsu', info: 'männlich', dienst: 'ko-KR-HyunsuMultilingualNeural', ausgleich: 1 },
  { id: 'tanja', name: 'Tanja', info: 'weiblich', dienst: 'de-DE-TanjaNeural', ausgleich: 1 },
  { id: 'christoph', name: 'Christoph', info: 'männlich', dienst: 'de-DE-ChristophNeural', ausgleich: 1 },
  { id: 'ava', name: 'Ava', info: 'weiblich', dienst: 'en-US-AvaMultilingualNeural', ausgleich: 1 },
  { id: 'andrew', name: 'Andrew', info: 'männlich', dienst: 'en-US-AndrewMultilingualNeural' },
  { id: 'emma', name: 'Emma', info: 'weiblich', dienst: 'en-US-EmmaMultilingualNeural', ausgleich: 2 },
  { id: 'brian', name: 'Brian', info: 'männlich', dienst: 'en-US-BrianMultilingualNeural' },
];

/** Wer fremdsprachige Wörter spricht, egal welche Stimme für Deutsch gewählt ist. Andere Fächer liest die Gerätestimme. */
export const FREMDSPRACHEN: Record<string, string> = { es: 'es-ES-AlvaroNeural' };

/** Hörprobe für die Stimmenauswahl. */
export const PROBE = 'Hallo! So klinge ich. Ich lese dir deine Lektionen vor, zum Beispiel auf dem Weg zur Schule.';

/** Alles, was in einer Lektion gesprochen werden kann – auch die zugeklappten Vertiefungen. */
export function vorleseTexte(node: Pick<TopicNode, 'id' | 'title' | 'blocks'>, lang: string): { id: string; text: string }[] {
  const alle = new Set(node.blocks.map((b) => b.id));
  return [{ id: `title-${node.id}`, text: node.title }, ...lessonSegments(node.blocks, lang, alle).map((s) => ({ id: s.id, text: s.speak }))];
}

/** Kurze Prüfsumme (cyrb53) über alle Texte einer Lektion. */
export function textPruefsumme(texte: string[]): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const c of texte.join('\n')) {
    const n = c.codePointAt(0)!;
    a = Math.imul(a ^ n, 2654435761);
    b = Math.imul(b ^ n, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
