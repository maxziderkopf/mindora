// Schlanker IndexedDB-Wrapper. Jede Sammlung ist ein eigener Object Store (keyPath "id").
import { COLLECTIONS } from './types';

const DB_NAME = 'lernwerk';
const DB_VERSION = 1;
const EXTRA_STORES = ['meta', 'blobs', 'tombstones'];

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const name of [...COLLECTIONS, ...EXTRA_STORES]) {
        if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: 'id' });
      }
    };
    // Schließt der Browser die Verbindung oder scheitert das Öffnen, versucht es der nächste Zugriff neu.
    const neuVersuchen = () => {
      dbPromise = null;
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onclose = neuVersuchen;
      db.onversionchange = () => {
        db.close();
        neuVersuchen();
      };
      resolve(db);
    };
    req.onerror = () => {
      neuVersuchen();
      reject(req.error);
    };
  });
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAll<T = any>(store: string): Promise<T[]> {
  const db = await open();
  return wrap(db.transaction(store, 'readonly').objectStore(store).getAll()) as Promise<T[]>;
}

export async function get<T = any>(store: string, id: string): Promise<T | undefined> {
  const db = await open();
  return wrap(db.transaction(store, 'readonly').objectStore(store).get(id)) as Promise<T | undefined>;
}

export async function putMany(store: string, items: any[]): Promise<void> {
  if (!items.length) return;
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    for (const it of items) os.put(it);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function put(store: string, item: any): Promise<void> {
  return putMany(store, [item]);
}

export async function delMany(store: string, ids: string[]): Promise<void> {
  if (!ids.length) return;
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    for (const id of ids) os.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAll(): Promise<void> {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const names = [...COLLECTIONS, ...EXTRA_STORES];
    const tx = db.transaction(names, 'readwrite');
    for (const n of names) tx.objectStore(n).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function putBlob(id: string, blob: Blob): Promise<void> {
  return put('blobs', { id, blob });
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  const rec = await get<{ id: string; blob: Blob }>('blobs', id);
  return rec?.blob;
}

/** Bittet den Browser, die Daten nicht automatisch zu löschen (wichtig für Offline-Nutzung). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch {
    /* ignorieren */
  }
  return false;
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    if (e) return { usage: e.usage ?? 0, quota: e.quota ?? 0 };
  } catch {
    /* ignorieren */
  }
  return null;
}
