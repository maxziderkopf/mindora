// Originalseiten (Fotos, Arbeitsblätter, PDFs), aus denen Claude den Stoff gemacht hat.
// Sie liegen offen neben der App (scripts/seiten.mjs), werden einmal geladen und offline gespeichert.
import { useSyncExternalStore } from 'react';
import { getBlob, putBlob } from './db';
import { descendantIds, nodePath, state, upsert } from './store';
import type { ID, Material } from './types';

export type PageError = 'offline' | 'fehlt' | 'voll';

function merkeGespeichert(id: ID) {
  const m = state.materials[id];
  if (m && !m.hasBlob) upsert('materials', { ...m, hasBlob: true });
}

/** Liefert die Originaldatei – aus dem Gerätespeicher oder frisch geladen. */
export async function loadPage(m: Material): Promise<Blob | PageError> {
  const da = await getBlob(m.id).catch(() => undefined);
  if (da) {
    merkeGespeichert(m.id);
    return da;
  }
  if (!m.remote) return 'fehlt';
  let data: ArrayBuffer;
  try {
    const res = await fetch(`./${m.remote}`);
    if (!res.ok) return 'fehlt';
    data = await res.arrayBuffer();
  } catch {
    return 'offline';
  }
  const blob = new Blob([data], { type: m.mime });
  try {
    await putBlob(m.id, blob);
    merkeGespeichert(m.id);
  } catch {
    // Speicher voll: Die Seite lässt sich trotzdem ansehen, sie bleibt nur nicht auf dem Gerät.
  }
  return blob;
}

const alleSeiten = () => Object.values(state.materials).filter((m) => m.remote);
export const pageCounts = () => ({ total: alleSeiten().length, loaded: alleSeiten().filter((m) => m.hasBlob).length });

// ---------- Alle Seiten im Hintergrund laden ----------

let status: { busy: boolean; error?: PageError } = { busy: false };
const listeners = new Set<() => void>();
const setStatus = (s: typeof status) => {
  status = s;
  listeners.forEach((l) => l());
};
export const usePageStatus = () => useSyncExternalStore((fn) => (listeners.add(fn), () => listeners.delete(fn)), () => status);

export async function downloadPages() {
  if (status.busy) return;
  setStatus({ busy: true });
  let error: PageError | undefined;
  for (const m of alleSeiten().filter((x) => !x.hasBlob)) {
    const r = await loadPage(m);
    if (typeof r !== 'string') {
      const jetzt = state.materials[m.id];
      if (!jetzt || jetzt.hasBlob) continue; // gespeichert oder inzwischen gelöscht
      error = 'voll';
      break;
    }
    error = r;
    if (r !== 'fehlt') break; // offline: die übrigen klappen auch nicht
  }
  setStatus({ busy: false, error });
}

export const PAGE_ERROR: Record<PageError, string> = {
  offline: 'Diese Seite ist noch nicht auf dem Gerät. Öffne sie einmal mit Internet.',
  fehlt: 'Diese Seite wurde nicht gefunden.',
  voll: 'Der Speicher auf dem Gerät ist voll. Die restlichen Seiten siehst du nur mit Internet.',
};

// ---------- Welche Seiten gehören wozu? ----------

const sortiert = (list: Material[]) => list.sort((a, b) => (a.order ?? 1e6) - (b.order ?? 1e6) || a.title.localeCompare(b.title, 'de', { numeric: true }) || a.createdAt - b.createdAt);
const istSeite = (m?: Material): m is Material => !!m && (m.kind === 'image' || m.kind === 'pdf');

/** Seiten eines Kapitels. Hat es keine eigenen, gelten die des ganzen Themas. */
export function pagesFor(nodeId: ID): { pages: Material[]; own: boolean } {
  const n = state.nodes[nodeId];
  if (!n) return { pages: [], own: false };
  const sammeln = (id: ID) => {
    const ids = new Set(descendantIds(id));
    const verlinkt = new Set([...ids].flatMap((x) => state.nodes[x]?.pageIds ?? []));
    return sortiert(Object.values(state.materials).filter((m) => istSeite(m) && ((m.nodeId && ids.has(m.nodeId)) || verlinkt.has(m.id))));
  };
  const eigene = sammeln(nodeId);
  if (eigene.length || !n.parentId) return { pages: eigene, own: true };
  return { pages: sammeln(nodePath(nodeId)[0].id), own: false };
}
