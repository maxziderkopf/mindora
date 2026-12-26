// Holt die Tondateien der natürlichen Stimmen und behält sie auf dem Gerät (Cache API), damit Anhören offline geht.
import { useSyncExternalStore } from 'react';
import PLAN_JSON from '../content/stimmen.json';
import { PROBE, STIMMEN, textPruefsumme, vorleseTexte } from './stimmen';
import { activeNodeIds, state } from './store';

/** Prüfsumme der Lektion → Stimme → Satzanfänge in ms, letzter Wert = Gesamtlänge. */
const PLAN = PLAN_JSON as Record<string, Record<string, number[]>>;
const FACH = 'mindora-stimmen';
const PROBE_SUMME = textPruefsumme([PROBE]);
const BYTE_JE_MS = 6; // MP3 mit 48 kbit/s

const url = (stimme: string, summe: string) => `./stimmen/${stimme}/${summe}.mp3`;
const absolut = (u: string) => new URL(u, location.href).href;
const urls = (stimme: string) => Object.keys(PLAN).filter((s) => PLAN[s][stimme]).map((s) => url(stimme, s));

export function tonFuer(stimme: string, summe?: string): { url: string; zeiten: number[] } | null {
  const zeiten = summe ? PLAN[summe]?.[stimme] : undefined;
  return zeiten ? { url: url(stimme, summe!), zeiten } : null;
}
export const probeUrl = (stimme: string) => tonFuer(stimme, PROBE_SUMME)?.url ?? null;

const fach = async () => {
  try {
    return await caches.open(FACH);
  } catch {
    return null; // z. B. privates Fenster
  }
};

/** Tondatei vom Gerät, sonst aus dem Netz (und dann behalten). null = gerade nicht erreichbar. */
export async function holeTon(u: string): Promise<Blob | null> {
  const c = await fach();
  try {
    const da = await c?.match(absolut(u));
    if (da) return await da.blob();
    const res = await fetch(u);
    if (!res.ok || !/audio|octet/.test(res.headers.get('content-type') ?? '')) return null;
    const blob = await res.blob();
    await c?.put(absolut(u), new Response(blob, { headers: { 'content-type': 'audio/mpeg' } })).catch(() => {});
    return blob;
  } catch {
    return null;
  }
}

// ---------- Fach für Fach für unterwegs laden ----------

export interface Paket {
  id: string;
  name: string;
  dateien: { url: string; ms: number }[];
}

/** Was es mit dieser Stimme zum Mitnehmen gibt, je Fach: Schulfächer zuerst, Themen im Archiv bleiben draußen. */
export function pakete(stimme: string): Paket[] {
  const aktiv = new Set(activeNodeIds());
  const lektionen = Object.values(state.nodes).filter((n) => n.blocks.length && aktiv.has(n.id));
  return Object.values(state.subjects)
    .sort((a, b) => Number(a.schule === false) - Number(b.schule === false) || a.order - b.order)
    .map((f) => ({
      id: `${stimme}/${f.id}`,
      name: f.name,
      dateien: lektionen
        .filter((n) => n.subjectId === f.id)
        .map((n) => tonFuer(stimme, textPruefsumme(vorleseTexte(n, f.lang ?? 'de-DE').map((t) => t.text))))
        .filter((t) => t !== null)
        .map((t) => ({ url: absolut(t.url), ms: t.zeiten.at(-1)! })),
    }))
    .filter((p) => p.dateien.length);
}

export const megabyte = (dateien: Paket['dateien']) => Math.max(1, Math.round((dateien.reduce((n, d) => n + d.ms, 0) * BYTE_JE_MS) / 1e6));

export interface LadeStand {
  /** Adressen der Tondateien, die schon auf dem Gerät sind. */
  da: Set<string>;
  /** Pakete, die geladen werden sollen – das erste lädt gerade. */
  schlange: Paket[];
  fehler: boolean;
}
let stand: LadeStand = { da: new Set(), schlange: [], fehler: false };
const hoerer = new Set<() => void>();
const setze = (p: Partial<LadeStand>) => {
  stand = { ...stand, ...p };
  hoerer.forEach((h) => h());
};
export const ladeStand = () => stand;
export const useLadeStand = () => useSyncExternalStore((h) => (hoerer.add(h), () => hoerer.delete(h)), ladeStand);

/** Sieht nach, was schon auf dem Gerät ist, und wirft Dateien zu altem Stoff weg. */
export async function pruefeStand() {
  if (stand.schlange.length) return;
  const c = await fach();
  const da = new Set((await c?.keys())?.map((r) => r.url) ?? []);
  const gueltig = new Set(STIMMEN.flatMap((s) => urls(s.id)).map(absolut));
  for (const u of [...da]) {
    if (gueltig.has(u)) continue;
    await c?.delete(u);
    da.delete(u);
  }
  if (!stand.schlange.length) setze({ da, fehler: false });
}

/** Lädt ein Fach; tippt man mehrere an, kommen sie nacheinander dran. */
export async function ladePaket(p: Paket) {
  if (stand.schlange.some((x) => x.id === p.id)) return;
  setze({ schlange: [...stand.schlange, p], fehler: false });
  if (stand.schlange.length > 1) return;
  while (stand.schlange.length) {
    for (const { url: u } of stand.schlange[0].dateien) {
      if (stand.da.has(u)) continue;
      // Erst wenn die Datei wirklich im Speicher liegt, zählt sie: Bei vollem Gerät käme sie sonst nur aus dem Netz
      if (!(await holeTon(u)) || !(await (await fach())?.match(u))) {
        setze({ schlange: [], fehler: true });
        return;
      }
      setze({ da: new Set(stand.da).add(u) });
    }
    setze({ schlange: stand.schlange.slice(1) });
  }
}
