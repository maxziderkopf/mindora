// App-Zustand: alles liegt im Speicher und wird bei jeder Änderung sofort in IndexedDB geschrieben.
import { useSyncExternalStore } from 'react';
import * as db from './db';
import {
  COLLECTIONS,
  type Base,
  type Card,
  type CollectionName,
  type Collections,
  type ContentPack,
  type ID,
  type OffenePruefung,
  type OffeneRunde,
  type Profile,
  type Settings,
  type TopicNode,
  type Tombstone,
} from './types';
import { newSrs } from './srs';

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  dailyGoal: 50,
  newCardsPerDay: 15,
  nurSchule: true,
  sound: true,
  reduceMotion: false,
  ttsRate: 1,
  vorleser: 'hyunsu',
  ttsVoice: null,
  ttsVoiceEn: null,
  ttsAutoNext: true,
  ttsFollow: true,
  ttsWakeLock: false,
  aiKey: '',
  aiModel: 'claude-opus-5-6',
  syncUrl: '',
  syncToken: '',
  examPassPercent: 70,
};

function defaultProfile(): Profile {
  const t = Date.now();
  return {
    id: 'profile',
    createdAt: t,
    updatedAt: t,
    onboarded: false,
    settings: { ...DEFAULT_SETTINGS },
    achievements: {},
    questsClaimed: {},
    installedPacks: {},
    chat: [],
  };
}

export interface AppState extends Collections {
  profile: Profile;
  tombstones: Record<ID, Tombstone>;
  ready: boolean;
  runde?: OffeneRunde;
  pruefung?: OffenePruefung;
  /** Prüfsumme des Passworts, mit dem dieses Gerät geöffnet wurde (lib/passwort.ts) */
  zugang?: string;
}

function emptyCollections(): Collections {
  return Object.fromEntries(COLLECTIONS.map((c) => [c, {}])) as unknown as Collections;
}

export const state: AppState = { ...emptyCollections(), profile: defaultProfile(), tombstones: {}, ready: false };

let version = 0;
const listeners = new Set<() => void>();
let notifyScheduled = false;

function notify() {
  version++;
  if (notifyScheduled) return;
  notifyScheduled = true;
  queueMicrotask(() => {
    notifyScheduled = false;
    listeners.forEach((l) => l());
  });
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getVersion() {
  return version;
}

/** React-Hook: rendert neu, sobald sich der Zustand ändert. */
export function useStore(): AppState {
  useSyncExternalStore(subscribe, getVersion);
  return state;
}

/** Memoisiert eine teure Ableitung pro Zustandsversion. */
export function memo<T>(fn: () => T): () => T {
  let v = -1;
  let cached: T;
  return () => {
    if (v !== version) {
      cached = fn();
      v = version;
    }
    return cached;
  };
}

export const uid = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`).replace(/-/g, '').slice(0, 16);

/** Reihenfolge wie im Lernstoff, Eigenes danach. */
export const nachPlatz = (a: Base, b: Base) => (a.order ?? 1e6) - (b.order ?? 1e6) || a.createdAt - b.createdAt;

export async function loadState() {
  const results = await Promise.all(COLLECTIONS.map((c) => db.getAll(c)));
  COLLECTIONS.forEach((c, i) => {
    const map: Record<string, any> = {};
    // Der Gerätespeicher gibt alles nach Kennung sortiert zurück
    if (c === 'questions' || c === 'cards' || c === 'exercises') results[i].sort(nachPlatz);
    for (const item of results[i]) map[item.id] = item;
    (state as any)[c] = map;
  });
  const profile = await db.get<Profile>('meta', 'profile');
  state.profile = profile
    ? { ...defaultProfile(), ...profile, settings: { ...DEFAULT_SETTINGS, ...profile.settings } }
    : defaultProfile();
  // Modelle aus Version 1 durch ihre Nachfolger ersetzen (gleicher Preis)
  state.profile.settings.aiModel = state.profile.settings.aiModel.replace(/^claude-(opus|sonnet)-5-5$/, 'claude-$1-5-6');
  const tombs = await db.getAll<Tombstone>('tombstones');
  state.tombstones = Object.fromEntries(tombs.map((t) => [t.id, t]));
  state.runde = await db.get<OffeneRunde>('meta', 'runde');
  state.pruefung = await db.get<OffenePruefung>('meta', 'pruefung');
  state.zugang = (await db.get<{ id: string; summe: string }>('meta', 'zugang'))?.summe;
  state.ready = true;
  notify();
}

// ---------- Schreiboperationen ----------

/** leise: Die Anzeige bleibt stehen, für Kleinigkeiten, die sich alle paar Sekunden ändern. */
export function upsert<K extends CollectionName>(coll: K, items: any | any[], leise = false) {
  const list = Array.isArray(items) ? items : [items];
  const t = Date.now();
  const out = list.map((it) => {
    const prev = (state[coll] as any)[it.id];
    const merged = { ...(prev ?? {}), ...it, createdAt: prev?.createdAt ?? it.createdAt ?? t, updatedAt: t };
    (state[coll] as any)[it.id] = merged;
    return merged;
  });
  if (!leise) notify();
  db.putMany(coll, out).catch((e) => console.error('Speichern fehlgeschlagen', e));
  return out;
}

export function remove(coll: CollectionName, ids: ID[]) {
  if (!ids.length) return;
  const t = Date.now();
  const tombs: Tombstone[] = [];
  for (const id of ids) {
    delete (state[coll] as any)[id];
    const tomb = { id: `${coll}:${id}`, collection: coll, createdAt: t, updatedAt: t };
    state.tombstones[tomb.id] = tomb;
    tombs.push(tomb);
  }
  notify();
  db.delMany(coll, ids).catch(console.error);
  db.putMany('tombstones', tombs).catch(console.error);
}

export function updateProfile(patch: Partial<Profile>) {
  state.profile = { ...state.profile, ...patch, updatedAt: Date.now() };
  notify();
  db.put('meta', state.profile).catch(console.error);
}

export function updateSettings(patch: Partial<Settings>) {
  updateProfile({ settings: { ...state.profile.settings, ...patch } });
}

type Offen = { runde: OffeneRunde; pruefung: OffenePruefung };

/** Merkt sich, wo ein Quiz oder eine Prüfung gerade steht. Ohne notify(), denn angezeigt wird das erst auf der nächsten Seite. */
export function merkeOffen<K extends keyof Offen>(was: K, stand: Omit<Offen[K], 'id' | 'ts'>) {
  const neu = { ...stand, id: was, ts: Date.now() } as Offen[K];
  (state as Partial<Offen>)[was] = neu;
  db.put('meta', neu).catch(console.error);
}

export function vergissOffen(was: keyof Offen) {
  if (!state[was]) return;
  delete state[was];
  db.delMany('meta', [was]).catch(console.error);
}

/** Ersetzt Daten von außen (Import / Synchronisation) ohne Zeitstempel zu verändern. */
export async function replaceRaw(coll: CollectionName | 'tombstones', items: any[]) {
  const target = coll === 'tombstones' ? state.tombstones : (state as any)[coll];
  for (const it of items) target[it.id] = it;
  notify();
  await db.putMany(coll, items);
}

export async function deleteRaw(coll: CollectionName, ids: ID[]) {
  for (const id of ids) delete (state as any)[coll][id];
  notify();
  await db.delMany(coll, ids);
}

export async function resetAll() {
  await db.clearAll();
  Object.assign(state, emptyCollections(), { profile: defaultProfile(), tombstones: {}, runde: undefined, pruefung: undefined, zugang: undefined });
  notify();
}

// ---------- Selektoren für den Themenbaum ----------

export function childrenOf(subjectId: ID, parentId: ID | null): TopicNode[] {
  return Object.values(state.nodes)
    .filter((n) => n.subjectId === subjectId && (n.parentId ?? null) === parentId)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function descendantIds(nodeId: ID): ID[] {
  const out: ID[] = [nodeId];
  const byParent = new Map<ID, ID[]>();
  for (const n of Object.values(state.nodes)) {
    if (!n.parentId) continue;
    if (!byParent.has(n.parentId)) byParent.set(n.parentId, []);
    byParent.get(n.parentId)!.push(n.id);
  }
  for (let i = 0; i < out.length; i++) out.push(...(byParent.get(out[i]) ?? []));
  return out;
}

export function subjectNodeIds(subjectId: ID): ID[] {
  return Object.values(state.nodes)
    .filter((n) => n.subjectId === subjectId)
    .map((n) => n.id);
}

/** Alle Kapitel, die zu einem archivierten Thema gehören. */
export const archivedIds = memo(() => new Set(Object.values(state.nodes).filter((n) => n.archived).flatMap((n) => descendantIds(n.id))));

/** Kapitel, die gerade gelernt werden (ohne Archiv). */
export const activeNodeIds = (): ID[] => {
  const weg = archivedIds();
  return Object.keys(state.nodes).filter((id) => !weg.has(id));
};

/** Auflösung eines "Scopes" (Fach-ID, Knoten-ID, "schule" oder "all") zu Knoten-IDs. */
export function scopeNodeIds(scope: string): ID[] {
  if (scope === 'all' || !scope) return activeNodeIds();
  if (scope === 'schule') return activeNodeIds().filter((id) => state.subjects[state.nodes[id].subjectId]?.schule !== false);
  const ids = scope.split(',');
  const weg = archivedIds();
  const out = new Set<ID>();
  for (const id of ids) {
    if (state.subjects[id]) subjectNodeIds(id).forEach((x) => !weg.has(x) && out.add(x));
    else if (state.nodes[id]) descendantIds(id).forEach((x) => out.add(x));
  }
  return [...out];
}

export function scopeLabel(scope: string): string {
  if (scope === 'all' || !scope) return 'Alle Themen';
  if (scope === 'schule') return 'Schulfächer';
  const ids = scope.split(',');
  if (ids.length > 1) return `${ids.length} Kapitel`;
  return state.subjects[ids[0]]?.name ?? state.nodes[ids[0]]?.title ?? 'Auswahl';
}

export function nodePath(nodeId: ID): TopicNode[] {
  const path: TopicNode[] = [];
  let cur: TopicNode | undefined = state.nodes[nodeId];
  let guard = 0;
  while (cur && guard++ < 50) {
    path.unshift(cur);
    cur = cur.parentId ? state.nodes[cur.parentId] : undefined;
  }
  return path;
}

/** Lektionen eines Fachs in Lesereihenfolge (Tiefensuche) – für "nächstes Kapitel". */
export function lessonOrder(subjectId: ID): TopicNode[] {
  const out: TopicNode[] = [];
  const walk = (parent: ID | null) => {
    for (const n of childrenOf(subjectId, parent)) {
      out.push(n);
      walk(n.id);
    }
  };
  walk(null);
  return out;
}

export function nextLesson(nodeId: ID): TopicNode | undefined {
  const n = state.nodes[nodeId];
  if (!n) return;
  // nur innerhalb desselben Themas weiterblättern
  const thema = new Set(descendantIds(nodePath(nodeId)[0].id));
  const order = lessonOrder(n.subjectId).filter((x) => x.blocks.length > 0 && thema.has(x.id));
  const i = order.findIndex((x) => x.id === nodeId);
  return i >= 0 ? order[i + 1] : undefined;
}

/** Entfernt Material samt gespeicherter Originaldatei. */
export function removeMaterials(ids: ID[]) {
  remove('materials', ids);
  db.delMany('blobs', ids).catch(console.error);
}

/** Löscht einen Knoten samt Unterkapiteln und zugehörigen Fragen, Karten und Aufgaben. */
export function deleteNodeCascade(nodeId: ID) {
  const ids = new Set(descendantIds(nodeId));
  remove('questions', Object.values(state.questions).filter((q) => ids.has(q.nodeId)).map((q) => q.id));
  remove('cards', Object.values(state.cards).filter((c) => ids.has(c.nodeId)).map((c) => c.id));
  remove('exercises', Object.values(state.exercises).filter((e) => ids.has(e.nodeId)).map((e) => e.id));
  remove('progress', [...ids].filter((id) => state.progress[id]));
  removeMaterials(Object.values(state.materials).filter((m) => m.remote && m.nodeId && ids.has(m.nodeId)).map((m) => m.id));
  for (const m of Object.values(state.materials)) if (m.nodeId && ids.has(m.nodeId)) upsert('materials', { ...m, nodeId: null });
  remove('nodes', [...ids]);
}

export function deleteSubjectCascade(subjectId: ID) {
  const packId = state.subjects[subjectId]?.packId;
  for (const n of childrenOf(subjectId, null)) deleteNodeCascade(n.id);
  remove('nodes', subjectNodeIds(subjectId));
  removeMaterials(Object.values(state.materials).filter((m) => m.remote && m.subjectId === subjectId).map((m) => m.id));
  for (const m of Object.values(state.materials)) if (m.subjectId === subjectId) upsert('materials', { ...m, subjectId: null, nodeId: null });
  remove('subjects', [subjectId]);
  // Ein Thema von Claude, das du selbst löschst, bleibt gelöscht (Version 0) – bis du es zurückholst.
  const packs = { ...state.profile.installedPacks };
  if (packId) packs[packId] = 0;
  updateProfile({ installedPacks: packs });
}

/**
 * Entfernt ein Thema, das es nicht mehr gibt, vollständig – samt Lernstand, Statistik und Prüfungen,
 * damit Fortschritt und Fehlerkiste nur noch zeigen, was wirklich in der App ist.
 */
export function removePack(packId: string) {
  for (const s of Object.values(state.subjects).filter((x) => x.packId === packId)) {
    const nodeIds = new Set(subjectNodeIds(s.id));
    const qIds = new Set(Object.values(state.questions).filter((q) => nodeIds.has(q.nodeId)).map((q) => q.id));
    remove('qstats', [...qIds].filter((id) => state.qstats[id]));
    remove('events', Object.values(state.events).filter((e) => e.subjectId === s.id || (e.nodeId && nodeIds.has(e.nodeId))).map((e) => e.id));
    remove('exams', Object.values(state.exams).filter((x) => x.questionIds.length && x.questionIds.every((id) => qIds.has(id))).map((x) => x.id));
    const last = state.profile.lastPosition;
    if (last && ((last.nodeId && nodeIds.has(last.nodeId)) || last.route.includes(s.id) || [...nodeIds].some((id) => last.route.includes(id)))) updateProfile({ lastPosition: undefined });
    deleteSubjectCascade(s.id);
  }
  const packs = { ...state.profile.installedPacks };
  delete packs[packId];
  updateProfile({ installedPacks: packs });
}

// ---------- Inhaltspakete ----------

/**
 * Entfernt, was eine ältere Paketversion mitgebracht hat und in der neuen fehlt (z. B. umbenannte Vokabeln).
 * Eigene Einträge bleiben unangetastet: Sie tragen keine packId und haben zufällige IDs. Ältere Installationen
 * kannten noch keine packId bei Fragen/Karten – deren Paket-IDs beginnen aber immer mit der Kapitel-ID.
 */
export function removeStalePackItems(pack: ContentPack) {
  const packNodes = new Set(pack.nodes.map((n) => n.id));
  const fromPack = (x: { id: ID; nodeId: ID; packId?: string }) =>
    x.packId === pack.id || (!x.packId && packNodes.has(x.nodeId) && x.id.startsWith(`${x.nodeId}-`));
  const keep = {
    questions: new Set(pack.questions.map((q) => q.id)),
    cards: new Set(pack.cards.map((c) => c.id)),
    exercises: new Set(pack.exercises.map((e) => e.id)),
  };
  for (const coll of ['questions', 'cards', 'exercises'] as const) {
    const stale = Object.values(state[coll] as Record<ID, { id: ID; nodeId: ID; packId?: string }>).filter((x) => fromPack(x) && !keep[coll].has(x.id));
    remove(coll, stale.map((x) => x.id));
  }
  const pages = new Set((pack.pages ?? []).map((p) => p.id));
  removeMaterials(Object.values(state.materials).filter((m) => m.remote && m.packId === pack.id && !pages.has(m.id)).map((m) => m.id));
  const staleNodes = Object.values(state.nodes).filter((n) => n.packId === pack.id && !packNodes.has(n.id));
  for (const n of staleNodes) if (state.nodes[n.id]) deleteNodeCascade(n.id);
}

/** Was auf dem Gerät entsteht (Lernstand, Markierungen, Reihenfolge) und eine neue Fassung überlebt. */
const EIGENE_FELDER: Partial<Record<CollectionName, string[]>> = {
  subjects: ['order'],
  nodes: ['favorite', 'difficult', 'archived'],
  materials: ['hasBlob'],
  cards: ['srs'],
};

/** Übernimmt Einträge ganz aus dem Paket. Anders als bei upsert verschwindet, was in der neuen Fassung fehlt. */
function uebernimm(coll: CollectionName, packId: ID, items: { id: ID }[]) {
  const bisher = state[coll] as Record<ID, any>;
  const neu = items.map((it) => {
    const alt = bisher[it.id];
    const eigenes = Object.fromEntries((EIGENE_FELDER[coll] ?? []).filter((f) => alt?.[f] !== undefined).map((f) => [f, alt[f]]));
    delete bisher[it.id];
    return { ...it, ...eigenes, packId, createdAt: alt?.createdAt };
  });
  upsert(coll, neu);
}

export function installPack(pack: ContentPack) {
  const fach = { schule: true, order: Object.keys(state.subjects).length, ...pack.subject };
  uebernimm('subjects', pack.id, [fach]);
  uebernimm('nodes', pack.id, pack.nodes);
  uebernimm('materials', pack.id, pack.pages ?? []);
  uebernimm('questions', pack.id, pack.questions);
  uebernimm('exercises', pack.id, pack.exercises);
  uebernimm('cards', pack.id, pack.cards.map((c) => ({ ...c, srs: newSrs() })));
  removeStalePackItems(pack);
  updateProfile({ installedPacks: { ...state.profile.installedPacks, [pack.id]: pack.version } });
}

// ---------- Event-Bus für UI-Effekte (Konfetti, Toasts, XP) ----------

type BusEvent =
  | { type: 'toast'; text: string; tone?: 'info' | 'success' | 'error' | 'xp'; icon?: string }
  | { type: 'xp'; amount: number }
  | { type: 'levelup'; level: number }
  | { type: 'achievement'; id: string }
  | { type: 'confetti' };

const busListeners = new Set<(e: BusEvent) => void>();
export const bus = {
  emit(e: BusEvent) {
    busListeners.forEach((l) => l(e));
  },
  on(fn: (e: BusEvent) => void) {
    busListeners.add(fn);
    return () => {
      busListeners.delete(fn);
    };
  },
};

export const toast = (text: string, tone: 'info' | 'success' | 'error' | 'xp' = 'info') => bus.emit({ type: 'toast', text, tone });
