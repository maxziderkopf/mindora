// Zu jeder Vokabel gibt es zwei Quizfragen: die Bedeutung wählen und das Wort schreiben.
// Kommen beide kurz hintereinander, verrät die erste die Antwort auf die zweite.
import type { Question } from './types';

/** Die deutsche Bedeutung, um die es in einer Vokabelfrage geht, sonst die Kennung der Frage. */
export function wort(q: Question): string {
  if (q.type === 'single' && /^Was bedeutet (\p{RI}{2}|🌍) \*\*/u.test(q.prompt)) return q.options?.[q.correct?.[0] ?? 0] ?? q.id;
  return (q.type === 'input' && q.prompt.match(/^Übersetze ins \S+ 🇩🇪 „(.+)“$/)?.[1]) || q.id;
}

/** Von jedem Wort nur die erste Frage. */
export function jeWortEine(fragen: Question[]): Question[] {
  const schon = new Set<string>();
  return fragen.filter((q) => !schon.has(wort(q)) && schon.add(wort(q)));
}

/** Alle Fragen: erst von jedem Wort eine, dann die zweiten in derselben Folge. So liegen beide weit auseinander. */
export function zweiteNachHinten(fragen: Question[]): Question[] {
  const erste = jeWortEine(fragen);
  const dabei = new Set(erste);
  const platz = new Map(erste.map((q, i) => [wort(q), i]));
  return [...erste, ...fragen.filter((q) => !dabei.has(q)).sort((a, b) => platz.get(wort(a))! - platz.get(wort(b))!)];
}
