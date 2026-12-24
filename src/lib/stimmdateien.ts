// Holt die Tondateien der natürlichen Stimmen und behält sie auf dem Gerät (Cache API), damit Anhören offline geht.
import { useSyncExternalStore } from 'react';
import PLAN_JSON from '../content/stimmen.json';
import { PROBE, STIMMEN, textPruefsumme } from './stimmen';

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

// ---------- Eine Stimme ganz für unterwegs laden ----------

export interface LadeStand {
  stimme: string | null;
  fertig: number;
  gesamt: number;
  laeuft: boolean;
  fehler: boolean;
}
let stand: LadeStand = { stimme: null, fertig: 0, gesamt: 0, laeuft: false, fehler: false };
const hoerer = new Set<() => void>();
const setze = (p: Partial<LadeStand>) => {
  stand = { ...stand, ...p };
  hoerer.forEach((h) => h());
};
export const useLadeStand = () => useSyncExternalStore((h) => (hoerer.add(h), () => hoerer.delete(h)), () => stand);

export const groesseMB = (stimme: string) => Math.max(1, Math.round((Object.values(PLAN).reduce((n, p) => n + (p[stimme]?.at(-1) ?? 0), 0) * BYTE_JE_MS) / 1e6));

/** Zählt, was schon auf dem Gerät ist, und wirft Dateien zu altem Stoff weg. */
export async function pruefeStand(stimme: string) {
  if (stand.laeuft) return;
  const c = await fach();
  const da = new Set((await c?.keys())?.map((r) => r.url) ?? []);
  const gueltig = new Set(STIMMEN.flatMap((s) => urls(s.id)).map(absolut));
  for (const u of da) if (!gueltig.has(u)) await c?.delete(u);
  const soll = urls(stimme).map(absolut);
  if (!stand.laeuft) setze({ stimme, gesamt: soll.length, fertig: soll.filter((u) => da.has(u)).length, fehler: false });
}

export async function ladeStimme(stimme: string) {
  if (stand.laeuft) return;
  const soll = urls(stimme);
  setze({ stimme, gesamt: soll.length, fertig: 0, laeuft: true, fehler: false });
  for (const u of soll) {
    if (!(await holeTon(u))) {
      setze({ laeuft: false, fehler: true });
      return;
    }
    setze({ fertig: stand.fertig + 1 });
  }
  setze({ laeuft: false });
}
