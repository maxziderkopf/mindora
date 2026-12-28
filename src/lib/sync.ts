// Synchronisation zwischen Geräten über einen eigenen Sync-Server (server/sync-server.mjs).
// Offline-first: Alles wird lokal gespeichert; sobald eine Verbindung besteht, werden nur Änderungen
// seit dem letzten Abgleich übertragen. Konflikte: neuere Version (updatedAt) gewinnt, Löschungen über Tombstones.
import { useSyncExternalStore } from 'react';
import * as db from './db';
import { deleteRaw, replaceRaw, state, updateProfile } from './store';
import { COLLECTIONS, type CollectionName, type Profile, type Tombstone } from './types';

interface SyncMeta {
  id: 'sync';
  pushedUntil: number; // lokale Zeit: bis hierhin wurden Änderungen hochgeladen
  serverCursor: number; // Serverzeit: bis hierhin wurden Änderungen geholt
}

type SyncStatus = { phase: 'off' | 'idle' | 'syncing' | 'error' | 'offline'; last?: number; message?: string };

let status: SyncStatus = { phase: 'off' };
const listeners = new Set<() => void>();
const setStatus = (s: SyncStatus) => {
  status = s;
  listeners.forEach((l) => l());
};
export const useSyncStatus = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => status,
  );

export function syncConfigured() {
  return !!state.profile.settings.syncUrl;
}

function publicProfile(p: Profile) {
  // Gerätespezifisches und Geheimes bleibt lokal
  const { aiKey, syncUrl, syncToken, ...settings } = p.settings;
  return { ...p, chat: [], settings };
}

let running: Promise<void> | null = null;

export function syncNow(): Promise<void> {
  if (running) return running;
  running = doSync().finally(() => {
    running = null;
  });
  return running;
}

async function doSync() {
  const { syncUrl, syncToken } = state.profile.settings;
  if (!syncUrl) return setStatus({ phase: 'off' });
  if (!navigator.onLine) return setStatus({ phase: 'offline', last: state.profile.lastSync, message: 'Wartet auf Internetverbindung' });
  setStatus({ phase: 'syncing', last: state.profile.lastSync });
  try {
    const meta: SyncMeta = (await db.get<SyncMeta>('meta', 'sync')) ?? { id: 'sync', pushedUntil: 0, serverCursor: 0 };
    const startedAt = Date.now();
    const changes: Record<string, any[]> = {};
    for (const c of COLLECTIONS) {
      const items = Object.values(state[c] as Record<string, any>).filter((it) => it.updatedAt > meta.pushedUntil);
      if (items.length) changes[c] = items;
    }
    const tombstones = Object.values(state.tombstones).filter((t) => t.updatedAt > meta.pushedUntil);
    const profile = state.profile.updatedAt > meta.pushedUntil ? publicProfile(state.profile) : null;
    const res = await fetch(syncUrl.replace(/\/$/, '') + '/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(syncToken ? { Authorization: `Bearer ${syncToken}` } : {}) },
      body: JSON.stringify({ since: meta.serverCursor, changes, tombstones, profile }),
    });
    if (!res.ok) throw new Error(res.status === 401 ? 'Zugangsschlüssel falsch' : `Server antwortet mit ${res.status}`);
    const data: { now: number; changes: Record<string, any[]>; tombstones: Tombstone[]; profile: Profile | null } = await res.json();
    await applyRemote(data);
    await db.put('meta', { id: 'sync', pushedUntil: startedAt, serverCursor: data.now } satisfies SyncMeta);
    updateProfile({ lastSync: Date.now() });
    setStatus({ phase: 'idle', last: Date.now() });
  } catch (e: any) {
    setStatus({ phase: 'error', last: state.profile.lastSync, message: e?.message ?? String(e) });
  }
}

async function applyRemote(data: { changes: Record<string, any[]>; tombstones: Tombstone[]; profile: Profile | null }) {
  for (const [coll, items] of Object.entries(data.changes ?? {})) {
    if (!COLLECTIONS.includes(coll as CollectionName)) continue;
    const local = state[coll as CollectionName] as Record<string, any>;
    const newer = items.filter((it) => !local[it.id] || local[it.id].updatedAt < it.updatedAt);
    // Erhaltene Änderungen nicht beim nächsten Mal wieder hochladen: Zeitstempel bleibt der des Absenders
    if (newer.length) await replaceRaw(coll as CollectionName, newer);
  }
  for (const t of data.tombstones ?? []) {
    const [coll, id] = [t.collection, t.id.slice(t.collection.length + 1)];
    const local = (state[coll] as Record<string, any>)?.[id];
    if (local && local.updatedAt <= t.updatedAt) await deleteRaw(coll, [id]);
    await replaceRaw('tombstones', [t]);
  }
  if (data.profile) {
    const p = state.profile;
    const r = data.profile;
    updateProfile({
      onboarded: p.onboarded || r.onboarded,
      achievements: { ...r.achievements, ...p.achievements },
      questsClaimed: { ...r.questsClaimed, ...p.questsClaimed },
      installedPacks: { ...r.installedPacks, ...p.installedPacks },
      settings: r.updatedAt > p.updatedAt ? { ...p.settings, ...r.settings, aiKey: p.settings.aiKey, syncUrl: p.settings.syncUrl, syncToken: p.settings.syncToken } : p.settings,
    });
  }
}

let timer: number | undefined;

/** Startet die automatische Synchronisation: beim Start, bei wiederkehrender Verbindung und alle 3 Minuten. */
export function startAutoSync() {
  const tick = () => {
    if (syncConfigured()) syncNow();
    else setStatus({ phase: 'off' });
  };
  window.addEventListener('online', tick);
  window.addEventListener('offline', () => syncConfigured() && setStatus({ phase: 'offline', last: state.profile.lastSync, message: 'Wartet auf Internetverbindung' }));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && syncConfigured() && navigator.onLine) syncNow();
  });
  clearInterval(timer);
  timer = window.setInterval(tick, 3 * 60_000);
  setTimeout(tick, 1500);
}

// ---------- Export / Import ----------

export function exportData(): Blob {
  const data = {
    app: 'mindora',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: { ...state.profile, settings: { ...state.profile.settings, aiKey: '', syncToken: '' } },
    collections: Object.fromEntries(COLLECTIONS.map((c) => [c, Object.values(state[c])])),
    tombstones: Object.values(state.tombstones),
  };
  return new Blob([JSON.stringify(data)], { type: 'application/json' });
}

export async function importData(file: File): Promise<number> {
  const data = JSON.parse(await file.text());
  if (data.app !== 'mindora' && data.app !== 'lernwerk') throw new Error('Das ist keine Mindora-Sicherung.');
  let count = 0;
  for (const c of COLLECTIONS) {
    const items: any[] = data.collections?.[c] ?? [];
    const local = state[c] as Record<string, any>;
    const newer = items.filter((it) => !local[it.id] || local[it.id].updatedAt < it.updatedAt);
    count += newer.length;
    await replaceRaw(c, newer);
  }
  if (data.profile) {
    updateProfile({
      ...data.profile,
      // Einstellungen, die eine ältere Sicherung noch nicht kennt, bleiben wie sie sind
      settings: { ...state.profile.settings, ...data.profile.settings, aiKey: state.profile.settings.aiKey, syncToken: state.profile.settings.syncToken },
      achievements: { ...data.profile.achievements, ...state.profile.achievements },
    });
  }
  return count;
}
