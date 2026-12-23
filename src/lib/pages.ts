// Originalseiten (Fotos, Arbeitsblätter, PDFs), aus denen Claude den Stoff gemacht hat.
// Die App liegt öffentlich im Netz, deshalb sind die Seiten verschlüsselt (scripts/seiten.mjs).
// Mit dem Code aus den Einstellungen werden sie einmal geladen, entschlüsselt und offline gespeichert.
import { useSyncExternalStore } from 'react';
import { getBlob, putBlob } from './db';
import { descendantIds, nodePath, state, upsert } from './store';
import type { ID, Material } from './types';

const SALT = 'mindora-seiten-v1';
const RUNDEN = 210_000;

/** Tippfehler-tolerant: Groß/klein und Striche egal, O = 0, I und L = 1 (gleiche Regel in scripts/seiten.mjs). */
export const normCode = (code: string) => code.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '');

let keyCache: { code: string; key: Promise<CryptoKey> } | null = null;
function schluessel(code: string): Promise<CryptoKey> {
  const c = normCode(code);
  if (keyCache?.code !== c) {
    const enc = new TextEncoder();
    const key = crypto.subtle
      .importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveKey'])
      .then((roh) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(SALT), iterations: RUNDEN }, roh, { name: 'AES-GCM', length: 256 }, false, ['decrypt']));
    keyCache = { code: c, key };
  }
  return keyCache!.key;
}

export async function decryptPage(data: ArrayBuffer, code: string): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, await schluessel(code), data.slice(12));
}

export type PageError = 'code-fehlt' | 'code-falsch' | 'offline' | 'fehlt';

/** Liefert die Originaldatei – aus dem Gerätespeicher oder frisch geladen und entschlüsselt. */
export async function loadPage(m: Material): Promise<Blob | PageError> {
  const da = await getBlob(m.id);
  if (da) return da;
  if (!m.remote) return 'fehlt';
  const code = state.profile.settings.pageKey;
  if (!code) return 'code-fehlt';
  let data: ArrayBuffer;
  try {
    const res = await fetch(`./${m.remote}`);
    if (!res.ok) return 'fehlt';
    data = await res.arrayBuffer();
  } catch {
    return 'offline';
  }
  try {
    const blob = new Blob([await decryptPage(data, code)], { type: m.mime });
    await putBlob(m.id, blob);
    if (state.materials[m.id]) upsert('materials', { ...state.materials[m.id], hasBlob: true });
    return blob;
  } catch {
    return 'code-falsch';
  }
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
  if (status.busy || !state.profile.settings.pageKey) return;
  setStatus({ busy: true });
  let error: PageError | undefined;
  for (const m of alleSeiten().filter((x) => !x.hasBlob)) {
    const r = await loadPage(m);
    if (typeof r !== 'string') continue;
    error = r;
    if (r !== 'fehlt') break; // falscher Code oder offline: die übrigen klappen auch nicht
  }
  setStatus({ busy: false, error });
}

export const PAGE_ERROR: Record<PageError, string> = {
  'code-fehlt': 'Für die Originalseiten brauchst du einmal deinen Seiten-Code.',
  'code-falsch': 'Der Seiten-Code passt nicht. Bitte prüfe ihn noch einmal.',
  offline: 'Diese Seite ist noch nicht auf dem Gerät. Öffne sie einmal mit Internet.',
  fehlt: 'Diese Seite wurde nicht gefunden.',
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
