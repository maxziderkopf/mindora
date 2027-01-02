// Anhören geht dort weiter, wo es aufgehört hat – auch wenn der Bildschirm dabei aus war oder das Handy die App beendet hat.
import { record } from './activity';
import { saveProgress } from './progress';
import { state } from './store';
import type { ID } from './types';

type Satz = { id: string; blockId?: string };

/** Platz des gemerkten Satzes, -1 ohne. Fehlt er gerade (zugeklappte Vertiefung, geänderter Text), ist es der nächste danach. */
function gemerkterPlatz(nodeId: ID, saetze: Satz[]): number {
  const satz = state.progress[nodeId]?.satz;
  const genau = saetze.findIndex((s) => s.id === satz);
  if (!satz || genau >= 0) return genau;
  const reihe = state.nodes[nodeId]?.blocks.map((b) => b.id) ?? [];
  const block = reihe.indexOf(satz.split('~')[0]);
  return block < 0 ? -1 : saetze.findIndex((s) => reihe.indexOf(s.blockId ?? '') >= block);
}

/**
 * Mit welchem Satz das Vorlesen beginnt: wo es aufgehört hat, sonst vorn.
 * Im geöffneten Kapitel (offen) zählt, was zuletzt dran war: Wer selbst weitergelesen hat, will nicht zurückspringen.
 */
export function startsatz(nodeId: ID, saetze: Satz[], offen = false): number {
  const p = state.progress[nodeId];
  const gehoert = gemerkterPlatz(nodeId, saetze);
  const gelesen = offen && !p?.completed ? saetze.findIndex((s) => s.blockId === p?.lastBlock) : -1;
  return Math.max(0, gelesen >= 0 && saetze[gehoert]?.blockId !== p?.lastBlock ? gelesen : gehoert);
}

/** Mehrere Kapitel hören: zuerst das, bei dem das Vorlesen zuletzt stehen blieb, sonst das erste ungelesene. */
export function hoerkapitel(kapitel: ID[]): ID | undefined {
  const [zuletzt] = kapitel.filter((id) => state.progress[id]?.satz).sort((a, b) => state.progress[b].lastVisited - state.progress[a].lastVisited);
  return zuletzt ?? kapitel.find((id) => !state.progress[id]?.completed) ?? kapitel[0];
}

/** Dieser Satz ist jetzt dran. Alles ab „von“ wurde gerade ohne Sprung vorgelesen. */
export function merkeSatz(nodeId: ID, saetze: Satz[], platz: number, von = platz) {
  const p = state.progress[nodeId];
  const { id: satz, blockId } = saetze[platz];
  const block = (id?: string) => state.nodes[nodeId]?.blocks.find((b) => b.id === id);
  // Zu Ende vorgelesen zählt wie am Bildschirm gelesen
  const neu = [...new Set(saetze.slice(von, platz).map((s) => s.blockId ?? ''))].filter(
    (id) => id !== blockId && !p?.readBlocks.includes(id) && (block(id)?.type ?? 'heading') !== 'heading',
  );
  const lastBlock = block(blockId) ? blockId : p?.lastBlock;
  // Innerhalb eines Abschnitts ändert sich an der Anzeige nichts
  const leise = !!p?.satz && !neu.length && lastBlock === p.lastBlock;
  saveProgress(nodeId, { satz, lastBlock, readBlocks: [...(p?.readBlocks ?? []), ...neu] }, leise);
  if (!p?.completed) neu.forEach(() => record('section', { nodeId }));
}

/** Bis zum Schluss vorgelesen: Das Kapitel ist durch, beim nächsten Mal geht es wieder vorn los. */
export function zuEndeGehoert(nodeId: ID) {
  if (!state.progress[nodeId]?.completed) record('lesson', { nodeId });
  saveProgress(nodeId, { completed: true, satz: undefined });
}
