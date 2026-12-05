// Bibliothek: Inhaltspakete herunterladen (danach offline verfügbar) und aktualisieren.
import { useState } from 'react';
import { CheckCircle2, CloudDownload, RefreshCw, WifiOff } from 'lucide-react';
import { CATALOG, type PackInfo } from '../content/catalog';
import { installPack, state, toast, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { IconTile, TopBar, useOnline } from '../components/ui';

export async function downloadPack(p: PackInfo) {
  const pack = await p.load();
  installPack(pack);
  return pack;
}

/** Installierte Pakete, von denen es eine neuere Version gibt (z. B. eine neue Vokabelliste). */
export function outdatedPacks(): PackInfo[] {
  const installed = state.profile.installedPacks;
  return CATALOG.filter((p) => installed[p.id] !== undefined && installed[p.id] < p.version);
}

let updating = false;
/** Lädt neuere Paketversionen still nach. Lernstand bleibt erhalten; ohne Internet passiert nichts. */
export async function autoUpdatePacks() {
  if (updating || !navigator.onLine) return;
  const todo = outdatedPacks();
  if (!todo.length) return;
  updating = true;
  const done: string[] = [];
  for (const p of todo) {
    try {
      await downloadPack(p);
      done.push(p.name);
    } catch {
      /* nächstes Mal mit Internet */
    }
  }
  updating = false;
  if (done.length) toast(`Neue Inhalte geladen: ${done.join(', ')}`, 'success');
}

export function LibraryPage() {
  const app = useStore();
  const online = useOnline();
  const [busy, setBusy] = useState<string | null>(null);
  const get = async (p: PackInfo) => {
    setBusy(p.id);
    try {
      const pack = await downloadPack(p);
      toast(`„${p.name}“ ist jetzt offline verfügbar (${pack.nodes.length} Kapitel, ${pack.questions.length} Fragen, ${pack.cards.length} Karten)`, 'success');
    } catch {
      toast(`Download fehlgeschlagen – bist du online?`, 'error');
    } finally {
      setBusy(null);
    }
  };
  return (
    <>
      <TopBar title="Bibliothek" sub="Fertige Lernpakete" backTo="/subjects" />
      <div className="page stack">
        {!online && (
          <div className="callout achtung small"><WifiOff className="callout-icon" size={18} /><div>Du bist offline. Bereits heruntergeladene Pakete funktionieren weiter; neue Pakete brauchen eine Verbindung (mitgelieferte Pakete gehen auch offline).</div></div>
        )}
        {CATALOG.map((p) => {
          const installed = app.profile.installedPacks[p.id];
          const subject = Object.values(app.subjects).find((s) => s.packId === p.id);
          return (
            <div key={p.id} className="card">
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <IconTile icon={p.icon} color={p.color} size="lg" />
                <div className="grow">
                  <div className="row wrap" style={{ gap: 6 }}>
                    <h3>{p.name}</h3>
                    {p.bundled && <span className="chip tiny">mitgeliefert</span>}
                    {installed && installed >= p.version && <span className="chip success tiny"><CheckCircle2 size={12} /> offline verfügbar</span>}
                    {installed && installed < p.version && <span className="chip tiny">neue Inhalte</span>}
                  </div>
                  <p className="small muted" style={{ marginTop: 4 }}>{p.description}</p>
                  <div className="row wrap" style={{ marginTop: 12 }}>
                    {installed && subject ? (
                      <>
                        <button className="btn sm primary" onClick={() => navigate(`/subject/${subject.id}`)}>Öffnen</button>
                        <button className="btn sm" disabled={busy === p.id || (!online && !p.bundled)} onClick={() => get(p)}><RefreshCw size={14} /> Aktualisieren</button>
                      </>
                    ) : (
                      <button className="btn sm primary" disabled={busy === p.id || (!online && !p.bundled)} onClick={() => get(p)}>
                        <CloudDownload size={16} /> {busy === p.id ? 'Lädt …' : 'Herunterladen'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <p className="small muted center" style={{ marginTop: 10 }}>
          Beim Aktualisieren bleiben dein Lernstand, deine Karten-Intervalle sowie eigene Kapitel, Fragen und Karten erhalten.
          Änderungen an mitgelieferten Lektionen werden dabei durch die Paketversion ersetzt.
        </p>
      </div>
    </>
  );
}

/** Hinweis auf der Startseite: Fächer aus der Bibliothek, die noch nicht installiert sind. */
export function NewPacksCard() {
  const app = useStore();
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  const missing = CATALOG.filter((p) => !app.profile.installedPacks[p.id]);
  if (!missing.length) return null;
  const all = async () => {
    setBusy(true);
    let ok = 0;
    for (const p of missing) {
      try {
        await downloadPack(p);
        ok++;
      } catch {
        /* einzelne Pakete dürfen fehlschlagen */
      }
    }
    setBusy(false);
    toast(ok === missing.length ? `${ok} Fächer sind jetzt offline verfügbar` : `${ok} von ${missing.length} Fächern geladen – der Rest braucht Internet`, ok ? 'success' : 'error');
  };
  return (
    <div className="card" style={{ borderColor: 'rgba(255,204,77,0.35)' }}>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <IconTile icon="library" color="#ffcc4d" />
        <div className="grow">
          <div className="bold">{missing.length === 1 ? 'Ein Fach' : `${missing.length} Fächer`} noch nicht installiert</div>
          <div className="small muted" style={{ marginTop: 2 }}>{missing.map((p) => p.name).join(', ')}</div>
          <div className="row wrap" style={{ marginTop: 10 }}>
            <button className="btn sm primary" disabled={busy || !online} onClick={all}>
              <CloudDownload size={15} /> {busy ? 'Lädt …' : 'Alle herunterladen'}
            </button>
            <button className="btn sm ghost" onClick={() => navigate('/library')}>Einzeln auswählen</button>
          </div>
          {!online && <div className="tiny muted" style={{ marginTop: 6 }}>Zum Herunterladen brauchst du einmal Internet.</div>}
        </div>
      </div>
    </div>
  );
}
