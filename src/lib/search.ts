// Volltextsuche (BM25) über eigene Materialien und Lektionen.
// Grundlage für den Assistenten: Antworten beziehen sich nur auf gefundene Textstellen.
import { memo, state } from './store';
import { plain, splitSentences } from './text';
import type { ID } from './types';

export interface Passage {
  key: string;
  kind: 'material' | 'lesson';
  id: ID; // Material- oder Knoten-ID
  title: string;
  text: string;
  subjectId?: ID | null;
  nodeId?: ID | null;
}

const STOP = new Set(
  'der die das und oder ist sind ein eine einer eines einem einen mit zu zum zur auf für von im in am an als auch nicht nur wie was wird werden wurde es er sie wir ihr ich du man sich so dass bei aus nach über unter bis durch dann wenn noch schon kann können muss sehr mehr hat haben the a an and or is are of to in on for with by as at be it this that from was were'.split(
    ' ',
  ),
);

export function tokens(s: string): string[] {
  return (
    s
      .toLowerCase()
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/ß/g, 'ss')
      .match(/[a-z0-9]+/g) ?? []
  )
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

function stem(w: string) {
  if (w.length <= 4) return w;
  return w.replace(/(ungen|ungen|heiten|keiten|ern|en|er|es|em|e|n|s)$/, '');
}

function chunk(text: string, size = 4): string[] {
  const paras = text.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  let buf: string[] = [];
  for (const p of paras) {
    for (const s of splitSentences(p)) {
      buf.push(s);
      if (buf.length >= size) {
        out.push(buf.join(' '));
        buf = [];
      }
    }
    if (buf.length >= 2) {
      out.push(buf.join(' '));
      buf = [];
    }
  }
  if (buf.length) out.push(buf.join(' '));
  return out;
}

const index = memo(() => {
  const passages: Passage[] = [];
  for (const m of Object.values(state.materials)) {
    chunk(m.text).forEach((t, i) => passages.push({ key: `m:${m.id}:${i}`, kind: 'material', id: m.id, title: m.title, text: t, subjectId: m.subjectId, nodeId: m.nodeId }));
  }
  for (const n of Object.values(state.nodes)) {
    const texts: string[] = [];
    for (const b of n.blocks) {
      // Formeln ($…$) bleiben im Text, damit Zitate im Assistenten korrekt gerendert werden
      if ('text' in b && typeof b.text === 'string' && b.type !== 'heading') texts.push(b.text.replace(/\*\*|==/g, ''));
      if ('items' in b) texts.push(b.items.join('\n').replace(/\*\*|==/g, ''));
      if (b.type === 'formula' && b.caption) texts.push(b.caption);
    }
    chunk(texts.join('\n')).forEach((t, i) => passages.push({ key: `l:${n.id}:${i}`, kind: 'lesson', id: n.id, title: n.title, text: t, subjectId: n.subjectId, nodeId: n.id }));
  }
  const docs = passages.map((p) => {
    const tf = new Map<string, number>();
    for (const t of tokens(p.title + ' ' + plain(p.text).replace(/\\[a-zA-Z]+/g, ' '))) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { tf, len: [...tf.values()].reduce((a, b) => a + b, 0) };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((a, d) => a + d.len, 0) / Math.max(1, docs.length);
  return { passages, docs, df, avg };
});

export function search(query: string, opts: { limit?: number; subjectId?: ID | null; nodeIds?: Set<ID>; kind?: 'material' | 'lesson' } = {}): (Passage & { score: number })[] {
  const { passages, docs, df, avg } = index();
  const q = [...new Set(tokens(query))];
  if (!q.length) return [];
  const N = passages.length;
  const k1 = 1.4,
    b = 0.75;
  const out: (Passage & { score: number })[] = [];
  passages.forEach((p, i) => {
    if (opts.kind && p.kind !== opts.kind) return;
    if (opts.subjectId && p.subjectId !== opts.subjectId) return;
    if (opts.nodeIds && !(p.nodeId && opts.nodeIds.has(p.nodeId))) return;
    const d = docs[i];
    let score = 0;
    for (const t of q) {
      const f = d.tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avg));
    }
    if (p.kind === 'material') score *= 1.15; // eigene Unterlagen leicht bevorzugen
    if (score > 0) out.push({ ...p, score });
  });
  return out.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 6);
}

/** Wichtige Begriffe eines Textes (TF-IDF gegenüber dem gesamten Bestand). */
export function keyTerms(text: string, n = 8): string[] {
  const { df, passages } = index();
  const counts = new Map<string, { c: number; surface: string }>();
  for (const raw of text.match(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß-]{3,}/g) ?? []) {
    const t = tokens(raw)[0];
    if (!t || t.length < 4) continue;
    const e = counts.get(t) ?? { c: 0, surface: raw };
    e.c++;
    // bevorzugt die großgeschriebene Variante (Substantive)
    if (/^[A-ZÄÖÜ]/.test(raw)) e.surface = raw;
    counts.set(t, e);
  }
  const N = Math.max(1, passages.length);
  return [...counts.entries()]
    .map(([t, { c, surface }]) => ({ surface, score: c * Math.log(1 + N / (1 + (df.get(t) ?? 0))) * (/^[A-ZÄÖÜ]/.test(surface) ? 1.4 : 1) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.surface);
}
