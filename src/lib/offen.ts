// Angefangenes Quiz und angefangene Prüfung zurückholen. Fragen, die es nach einer Aktualisierung nicht mehr gibt, fallen dabei heraus.
import { state } from './store';
import type { ID, OffenePruefung, OffeneRunde, Question } from './types';

/** Gespeichert sind nur Kennungen, beim Zurückholen werden daraus wieder Fragen. */
export type Runde = Omit<OffeneRunde, 'fragen'> & { fragen: Question[] };
export type Pruefung = Omit<OffenePruefung, 'fragen' | 'id' | 'ts'> & { fragen: Question[] };

export const rundenAdresse = (r: Pick<OffeneRunde, 'scope' | 'nr'>) => `/quiz/${r.scope}?runde=${r.nr}`;

const da = (id: ID) => !!state.questions[id];

export function holeRunde(): Runde | undefined {
  const r = state.runde;
  if (!r) return undefined;
  const fragen = r.fragen.filter(da).map((id) => state.questions[id]);
  const platz = r.fragen.slice(0, r.platz).filter(da).length;
  if (platz >= fragen.length) return undefined;
  const gleiche = fragen[platz].id === r.fragen[r.platz];
  return { ...r, fragen, platz, antwort: gleiche ? r.antwort : undefined, urteil: gleiche ? r.urteil : undefined, ergebnisse: r.ergebnisse.filter((e) => da(e.frage)) };
}

/** Runde zum Weitermachen, auf Wunsch nur zu einer Auswahl. Nur geöffnet und noch nichts beantwortet zählt nicht. */
export function angefangeneRunde(scope?: string): Runde | undefined {
  const r = holeRunde();
  return r?.ergebnisse.length && (!scope || scope === r.scope) ? r : undefined;
}

/** von: Auswahl in der Adresse der Prüfungsseite. Ohne Auswahl geht jede angefangene Prüfung weiter. */
export function holePruefung(von: string | null): (Pruefung & { ts: number }) | undefined {
  const p = state.pruefung;
  if (!p || (von && von !== p.von)) return undefined;
  const fragen = p.fragen.filter(da).map((id) => state.questions[id]);
  return fragen.length ? { ...p, fragen, platz: Math.min(p.platz, fragen.length - 1) } : undefined;
}
