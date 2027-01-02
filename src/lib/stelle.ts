// „Im Kapitel nachlesen“: sucht im Kapitel die Stelle, an der die Antwort auf eine Frage steht.
// Verglichen werden die Wörter aus Antwort, Frage und Erklärung mit jedem Absatz. Was selten vorkommt oder fett gedruckt ist, zählt mehr.
import type { Block, ID, Question } from './types';

export interface Stelle {
  block: ID;
  /** Zeile, wenn in einer Liste genau eine passt */
  zeile?: number;
}

export const FUELLWOERTER = new Set(
  ('aber alle als also am an auch auf aus bei beim bis da das dass dein deine dem den denn der des die dies diese diesem diesen dieser dieses dir du durch ein eine einem einen einer eines er es etwas ' +
    'für gegen gehört genau gibt hast hat hatte ihr im immer in ist ja jede jeder jedes kann kannst kein keine man mehr mit muss nach nicht noch nur ob oder ohne sehr sein seine sich sie sind so soll ' +
    'über um und uns unter viel vom von vor war waren warum was welche welchem welchen welcher welches wenn wer werden wie wird wo wofür womit woran zu zum zur zwischen').split(' '),
);

/** Wortstämme: „Sätzen“ und „Satz“ sollen zusammenpassen. Zahlen bleiben, wie sie sind. */
function staemme(text: string): string[] {
  const woerter = text.replace(/<[^>]*>|\$[^$]*\$/g, ' ').toLowerCase().match(/\d+(?:[.,]\d+)*|\p{L}{2,}/gu) ?? [];
  return woerter
    .filter((w) => !FUELLWOERTER.has(w))
    .map((w) => (/^\d/.test(w) ? w : w.normalize('NFD').replace(/\p{M}/gu, '').replace(/(?<=.{3})(en|er|es|em|e|n|s)$/, '').slice(0, 7)));
}

export const fettes = (text: string) => [...text.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]).join(' ');

export function richtigeAntwort(q: Question): string {
  if (q.type === 'input') return q.answers?.[0] ?? '';
  if (q.type === 'order') return (q.lines ?? []).join(' ');
  const aus = q.type === 'line' ? q.lines : q.options;
  return (q.correct ?? []).map((k) => aus?.[k] ?? '').join(' ');
}

/** Wie gut passt jeder Text zu den gesuchten Wörtern? */
function punkte(texte: string[], gesucht: Map<string, number>): number[] {
  const inhalt = texte.map((t) => ({ alle: new Set(staemme(t)), fett: new Set(staemme(fettes(t))) }));
  return inhalt.map(({ alle, fett }) => {
    let summe = 0;
    for (const [wort, gewicht] of gesucht) {
      if (!alle.has(wort)) continue;
      const selten = Math.log(1 + texte.length / inhalt.filter((x) => x.alle.has(wort)).length);
      summe += gewicht * selten * (fett.has(wort) ? 1.5 : 1);
    }
    return summe / Math.sqrt(10 + alle.size);
  });
}

export function textVon(b: Block): string {
  switch (b.type) {
    case 'heading': case 'visual': case 'image': return '';
    case 'text': return b.text;
    case 'list': case 'steps': case 'summary': return b.items.join(' ');
    case 'svg': return `${b.svg} ${b.caption ?? ''}`;
    case 'formula': return b.caption ?? '';
    case 'code': return `${b.code}\n${b.caption ?? ''}`;
    default: return b.title === 'Quellen' ? '' : `${b.title ?? ''}\n${b.text}`;
  }
}

/** Gibt nichts zurück, wenn keine Stelle klar passt. Dann ist der Anfang des Kapitels besser als ein falscher Absatz. */
export function findeStelle(blocks: Block[], q: Question): Stelle | undefined {
  const gesucht = new Map<string, number>();
  for (const [text, gewicht] of [[q.explanation, 1], [q.prompt, 2], [richtigeAntwort(q), 4]] as const)
    for (const w of staemme(text ?? '')) gesucht.set(w, gewicht);
  const flagge = /\p{RI}{2}/u.test(q.prompt + (q.options ?? []).join(''));
  const p = punkte(blocks.map(textVon), gesucht).map((x, i) => x * (blocks[i].type === 'summary' ? 0.6 : blocks[i].type === 'svg' ? (flagge ? 3 : 0.6) : 1));
  const reihe = p.map((_, i) => i).sort((a, b) => p[b] - p[a]);
  const b = blocks[reihe[0]];
  const [bester, zweitbester] = [p[reihe[0]] ?? 0, p[reihe[1]] ?? 0];
  if (!bester || (bester < 2 && bester < 3 * zweitbester)) return undefined;
  let zeile: number | undefined;
  if (b.type === 'list' || b.type === 'steps' || b.type === 'summary') {
    const z = punkte(b.items, gesucht);
    const [erste, zweite] = z.map((_, i) => i).sort((x, y) => z[y] - z[x]);
    if (z[erste] > 1.5 * (z[zweite] ?? 0)) zeile = erste;
  }
  return { block: b.id, zeile };
}
