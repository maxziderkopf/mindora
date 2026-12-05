// Themen aus Claude (/mindora): Die App installiert, aktualisiert und entfernt sie von selbst.
// Die Seite „Von Claude“ zeigt sie und holt ein selbst gelöschtes Thema auf Wunsch zurück.
import { useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { CATALOG, type PackInfo } from '../content/catalog';
import { installPack, removePack, state, toast, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { Empty, IconTile, TopBar } from '../components/ui';

export async function downloadPack(p: PackInfo) {
  const pack = await p.load();
  installPack(pack);
  return pack;
}

let syncing = false;
/**
 * Gleicht die installierten Themen mit dem Katalog ab:
 * neue werden installiert, geänderte aktualisiert (Lernstand bleibt), weggefallene samt Lernstand entfernt.
 * Ein Thema, das du selbst gelöscht hast (Version 0), bleibt gelöscht.
 */
export async function syncPacks() {
  if (syncing) return;
  syncing = true;
  try {
    const installed = state.profile.installedPacks;
    const known = new Set(CATALOG.map((p) => p.id));
    const removed = Object.keys(installed).filter((id) => !known.has(id));
    for (const id of removed) removePack(id);
    const added: string[] = [];
    const updated: string[] = [];
    for (const p of CATALOG) {
      const v = state.profile.installedPacks[p.id];
      if (v === 0 || v === p.version) continue;
      try {
        await downloadPack(p);
        (v === undefined ? added : updated).push(p.name);
      } catch {
        /* beim nächsten Start erneut */
      }
    }
    if (added.length) toast(`Neu von Claude: ${added.join(', ')}`, 'success');
    if (updated.length) toast(`Aktualisiert: ${updated.join(', ')}`, 'success');
  } finally {
    syncing = false;
  }
}

export function LibraryPage() {
  const app = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const restore = async (p: PackInfo) => {
    setBusy(p.id);
    try {
      const pack = await downloadPack(p);
      toast(`„${p.name}“ ist wieder da (${pack.nodes.length} Kapitel, ${pack.questions.length} Fragen, ${pack.cards.length} Karten)`, 'success');
    } catch {
      toast('Das hat nicht geklappt – bitte später noch einmal.', 'error');
    } finally {
      setBusy(null);
    }
  };
  return (
    <>
      <TopBar title="Von Claude" sub="Themen, die Claude für dich in die App gebracht hat" backTo="/subjects" />
      <div className="page stack">
        {!CATALOG.length && (
          <Empty
            icon="sparkles"
            title="Noch nichts von Claude"
            text="Schreib in Claude „/mindora“ und was du lernen willst – Claude bringt den Stoff als neues Thema in die App."
          />
        )}
        {CATALOG.map((p) => {
          const v = app.profile.installedPacks[p.id];
          const subject = Object.values(app.subjects).find((s) => s.packId === p.id);
          return (
            <div key={p.id} className="card">
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <IconTile icon={p.icon} color={p.color} size="lg" />
                <div className="grow">
                  <div className="row wrap" style={{ gap: 6 }}>
                    <h3>{p.name}</h3>
                    {v && subject ? <span className="chip success tiny"><CheckCircle2 size={12} /> in der App</span> : <span className="chip tiny">von dir gelöscht</span>}
                  </div>
                  {p.description && <p className="small muted" style={{ marginTop: 4 }}>{p.description}</p>}
                  <div className="row wrap" style={{ marginTop: 12 }}>
                    {v && subject ? (
                      <button className="btn sm primary" onClick={() => navigate(`/subject/${subject.id}`)}>Öffnen</button>
                    ) : (
                      <button className="btn sm primary" disabled={busy === p.id} onClick={() => restore(p)}>
                        <RotateCcw size={15} /> {busy === p.id ? 'Lädt …' : 'Wieder hinzufügen'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <p className="small muted center" style={{ marginTop: 10 }}>
          <Sparkles size={13} style={{ verticalAlign: '-2px' }} /> Neue und geänderte Themen von Claude kommen beim nächsten Öffnen der App von selbst.
          Dein Lernstand bleibt dabei erhalten.
        </p>
      </div>
    </>
  );
}
