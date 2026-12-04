// Zerlegt Lektionsblöcke in Vorlese-Segmente. Dieselbe Zerlegung nutzt auch die Darstellung,
// damit der gerade gesprochene Satz exakt hervorgehoben werden kann.
import type { Block } from './types';
import { mathToSpeech, splitSentences, toSpeech } from './text';

export interface Seg {
  id: string;
  blockId: string;
  display: string;
  speak: string;
}

const TONE_LABEL: Record<string, string> = { merke: 'Merke', tipp: 'Tipp', achtung: 'Achtung', info: 'Info' };
export const VISUAL_NAMES: Record<string, string> = {};

function sentences(blockId: string, text: string, lang: string, start = 0, prefix = ''): Seg[] {
  const out: Seg[] = [];
  const paragraphs = text.split(/\n+/).filter((p) => p.trim());
  let i = start;
  paragraphs.forEach((p) => {
    for (const s of splitSentences(p)) {
      out.push({ id: `${blockId}~${i}`, blockId, display: s, speak: (i === start && prefix ? prefix + ' ' : '') + toSpeech(s, lang) });
      i++;
    }
  });
  return out;
}

export function blockSegments(b: Block, lang = 'de-DE', opts: { includeDeeper?: boolean } = {}): Seg[] {
  const L = lang.slice(0, 2);
  const one = (display: string, speak: string): Seg[] => [{ id: `${b.id}~0`, blockId: b.id, display, speak }];
  switch (b.type) {
    case 'heading':
      return one(b.text, toSpeech(b.text, L));
    case 'text':
      return sentences(b.id, b.text, L);
    case 'callout':
      return sentences(b.id, b.text, L, 0, `${b.title ?? TONE_LABEL[b.tone] ?? ''}:`);
    case 'example':
      return sentences(b.id, b.text, L, 0, `${b.title ? (L === 'en' ? 'Example: ' : 'Beispiel: ') + toSpeech(b.title, L) : L === 'en' ? 'Example' : 'Beispiel'}.`);
    case 'deeper':
      return opts.includeDeeper ? sentences(b.id, b.text, L, 0, b.title ? toSpeech(b.title, L) + '.' : '') : [];
    case 'steps':
      return b.items.map((it, i) => ({ id: `${b.id}~${i}`, blockId: b.id, display: it, speak: `${L === 'en' ? 'Step' : 'Schritt'} ${i + 1}: ${toSpeech(it, L)}` }));
    case 'list':
      return b.items.map((it, i) => ({ id: `${b.id}~${i}`, blockId: b.id, display: it, speak: toSpeech(it, L) }));
    case 'summary':
      return b.items.map((it, i) => ({
        id: `${b.id}~${i}`,
        blockId: b.id,
        display: it,
        speak: (i === 0 ? (L === 'en' ? 'Summary: ' : 'Zusammenfassung: ') : '') + toSpeech(it, L),
      }));
    case 'formula':
      return one(b.tex, `${L === 'en' ? 'Formula' : 'Formel'}: ${mathToSpeech(b.tex, L)}${b.caption ? '. ' + toSpeech(b.caption, L) : ''}`);
    case 'code':
      return one(b.caption ?? '', `${L === 'en' ? 'Code example' : 'Codebeispiel'} in ${b.lang}. ${b.caption ? toSpeech(b.caption, L) : ''}`);
    case 'visual':
      return b.caption ? one(b.caption, `${L === 'en' ? 'Interactive graphic' : 'Interaktive Grafik'}: ${toSpeech(b.caption, L)}`) : [];
    case 'image':
      return b.caption ? one(b.caption, `${L === 'en' ? 'Image' : 'Bild'}: ${toSpeech(b.caption, L)}`) : [];
    case 'svg':
      return b.caption ? one(b.caption, `Zeichnung: ${toSpeech(b.caption, L)}`) : [];
  }
}

export function lessonSegments(blocks: Block[], lang = 'de-DE', expanded: Set<string> = new Set()): Seg[] {
  return blocks.flatMap((b) => blockSegments(b, lang, { includeDeeper: expanded.has(b.id) }));
}
