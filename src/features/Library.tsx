// Bibliothek: Inhaltspakete herunterladen (danach offline verfügbar) und aktualisieren.
import { useState } from 'react';
import { CheckCircle2, CloudDownload, RefreshCw, WifiOff } from 'lucide-react';
import { CATALOG, type PackInfo } from '../content/catalog';
import { installPack, toast, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { IconTile, TopBar, useOnline } from '../components/ui';

export async function downloadPack(p: PackInfo) {
  const pack = await p.load();
  installPack(pack);
  return pack;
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
                    {installed && <span className="chip success tiny"><CheckCircle2 size={12} /> offline verfügbar</span>}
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
