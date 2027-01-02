// Spaced Repetition nach dem SM-2-Prinzip mit vier Bewertungen.
import { fmt } from './mathExpr';
import type { Card, SrsState } from './types';

export type Rating = 0 | 1 | 2 | 3; // Nochmal, Schwer, Gut, Leicht
export const RATING_LABELS = ['Nochmal', 'Schwer', 'Gut', 'Leicht'] as const;

const DAY = 86_400_000;
const MIN = 60_000;

export function newSrs(): SrsState {
  return { due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0 };
}

export function isNew(s: SrsState) {
  return s.reps === 0 && s.lapses === 0 && !s.last;
}

/** Nimmt reihum aus jeder Gruppe einen Eintrag (A1 B1 A2 B2 …), innerhalb der Gruppen bleibt die Reihenfolge. */
export function abwechselnd<T>(liste: T[], gruppe: (x: T) => string): T[] {
  const gruppen = new Map<string, T[]>();
  for (const x of liste) {
    const g = gruppe(x);
    if (!gruppen.has(g)) gruppen.set(g, []);
    gruppen.get(g)!.push(x);
  }
  const out: T[] = [];
  for (let i = 0; out.length < liste.length; i++) for (const g of gruppen.values()) if (i < g.length) out.push(g[i]);
  return out;
}

type Seiten = Pick<Card, 'id' | 'front' | 'back'>;

/**
 * Vokabeln gibt es in beide Richtungen. Direkt nach „hay que“ ist „man muss“ geschenkt, deshalb kommt die zweite Karte
 * eines Worts nach hinten: wenn die erste heute schon dran war oder weiter vorn in der Liste steht.
 */
export function trenneRichtungen<T extends Seiten>(liste: T[], heuteDran: Seiten[]): [zuerst: T[], spaeter: T[]] {
  // Beide Richtungen haben dieselben zwei Seiten, nur vertauscht. Ein Hinweis in der zweiten Zeile zählt nicht mit
  const wort = (x: Seiten) => [x.front, x.back].map((s) => s.split('\n')[0]).sort().join(' = ');
  const dran = new Map(heuteDran.map((x) => [wort(x), x.id]));
  const zuerst: T[] = [];
  const spaeter: T[] = [];
  for (const x of liste) {
    const andere = dran.get(wort(x));
    (andere && andere !== x.id ? spaeter : zuerst).push(x);
    if (!andere) dran.set(wort(x), x.id);
  }
  return [zuerst, spaeter];
}

/** Fälligkeit auf 4 Uhr morgens des Zieltags legen, damit Karten "über Nacht" fällig werden. */
function dueInDays(days: number, now: number) {
  const d = new Date(now + days * DAY);
  d.setHours(4, 0, 0, 0);
  return d.getTime();
}

export function schedule(s: SrsState, rating: Rating, now = Date.now()): SrsState {
  let { interval, ease, reps, lapses } = s;
  if (rating === 0) {
    lapses = reps > 0 ? lapses + 1 : lapses;
    reps = 0;
    interval = 0;
    ease = Math.max(1.3, ease - 0.2);
    return { due: now + MIN, interval, ease, reps, lapses, last: now };
  }
  if (rating === 1) {
    interval = reps === 0 ? 1 : Math.max(interval + 1, Math.round(interval * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (rating === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
  } else {
    interval = reps === 0 ? 4 : Math.round(Math.max(interval, 1) * ease * 1.3);
    ease = ease + 0.15;
  }
  interval = Math.min(interval, 3650);
  return { due: dueInDays(interval, now), interval, ease, reps: reps + 1, lapses, last: now };
}

export function previewLabel(s: SrsState, rating: Rating): string {
  if (rating === 0) return '< 1 Min';
  const n = schedule(s, rating).interval;
  if (n < 1) return 'heute';
  if (n === 1) return '1 Tag';
  if (n < 30) return `${n} Tage`;
  if (n < 365) return `${Math.round(n / 30)} Mon.`;
  return `${fmt(n / 365, 1)} J.`;
}

export function isDue(s: SrsState, now = Date.now()) {
  return !isNew(s) && s.due <= now;
}

/** "Gefestigt": Intervall von mindestens 7 Tagen. */
export function isMature(s: SrsState) {
  return s.interval >= 7;
}
