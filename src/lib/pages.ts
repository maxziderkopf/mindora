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

const RSA = 384; // Länge des verpackten Seitenschlüssels am Anfang jeder Datei
const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/** Öffnet mit dem Code den privaten Schlüssel aus seiten/schluessel.json. Falscher Code → Fehler. */
export async function openKey(privat: string, code: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const roh = await crypto.subtle.importKey('raw', enc.encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(SALT), iterations: RUNDEN }, roh, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const data = bytes(privat);
  const pkcs8 = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12));
  return crypto.subtle.importKey('pkcs8', pkcs8, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
}

export async function decryptPage(data: ArrayBuffer, privat: CryptoKey): Promise<ArrayBuffer> {
  const roh = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privat, data.slice(0, RSA));
  const key = await crypto.subtle.importKey('raw', roh, 'AES-GCM', false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(RSA, RSA + 12) }, key, data.slice(RSA + 12));
}

let keyCache: { code: string; key: CryptoKey } | null = null;
async function privatKey(code: string): Promise<CryptoKey | PageError> {
  if (keyCache?.code === code) return keyCache.key;
  let privat: string;
  try {
    const res = await fetch('./seiten/schluessel.json');
    if (!res.ok) return 'fehlt';
    privat = (await res.json()).privat;
  } catch {
    return 'offline';
  }
  try {
    const key = await openKey(privat, code);
    keyCache = { code, key };
    return key;
  } catch {
    return 'code-falsch';
  }
}

export type PageError = 'code-fehlt' | 'code-falsch' | 'offline' | 'fehlt';

/** Liefert die Originaldatei – aus dem Gerätespeicher oder frisch geladen und entschlüsselt. */
export async function loadPage(m: Material): Promise<Blob | PageError> {
  const da = await getBlob(m.id);
  if (da) return da;
  if (!m.remote) return 'fehlt';
  const code = state.profile.settings.pageKey;
  if (!code) return 'code-fehlt';
  const key = await privatKey(code);
  if (typeof key === 'string') return key;
  let data: ArrayBuffer;
  try {
    const res = await fetch(`./${m.remote}`);
    if (!res.ok) return 'fehlt';
    data = await res.arrayBuffer();
  } catch {
    return 'offline';
  }
  try {
    const blob = new Blob([await decryptPage(data, key)], { type: m.mime });
    await putBlob(m.id, blob);
    if (state.materials[m.id]) upsert('materials', { ...state.materials[m.id], hasBlob: true });
    return blob;
  } catch {
    return 'fehlt';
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
