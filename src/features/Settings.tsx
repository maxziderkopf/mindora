// Einstellungen: kurze Übersicht, jeder Bereich hat seine eigene Unterseite (?s=…).
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, CloudUpload, Download, ExternalLink, HardDrive, Library, Mic2, RefreshCw, ScanText, SlidersHorizontal, Smartphone, Sparkles, Trash2, Upload, Volume2 } from 'lucide-react';
import { resetAll, state, toast, updateSettings, useStore } from '../lib/store';
import { AI_MODELS, aiErrorText, testAiKey } from '../lib/assistant';
import { exportData, importData, syncNow, useSyncStatus } from '../lib/sync';
import { RATES, tts } from '../lib/tts';
import { requestPersistence, storageEstimate } from '../lib/db';
import { Segmented, Switch, TopBar, confirmDialog, relTime, useOnline } from '../components/ui';
import { VoiceSheet } from './Player';
import { PageKeyForm } from './Pages';
import { PAGE_ERROR, downloadPages, pageCounts, usePageStatus } from '../lib/pages';
import { navigate, useRoute } from '../lib/router';

const BEREICHE = [
  { id: 'ai', icon: Sparkles, t: 'Claude' },
  { id: 'seiten', icon: ScanText, t: 'Originalseiten' },
  { id: 'lernen', icon: SlidersHorizontal, t: 'Name und Lernen' },
  { id: 'vorlesen', icon: Volume2, t: 'Vorlesen' },
  { id: 'daten', icon: HardDrive, t: 'Sicherung und Speicher' },
  { id: 'sync', icon: CloudUpload, t: 'Mehrere Geräte' },
  { id: 'app', icon: Smartphone, t: 'App installieren' },
] as const;

declare global {
  interface Window {
    __installPrompt?: any;
  }
}

export function SettingsPage() {
  const s0 = useRoute().query.get('s') ?? '';
  const bereich = BEREICHE.find((b) => b.id === s0);
  const seiten = usePageStatus();
  const app = useStore();
  const s = app.profile.settings;
  const online = useOnline();
  const sync = useSyncStatus();
  const [voices, setVoices] = useState(false);
  const [keyTest, setKeyTest] = useState<string | null>(null);
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [installable, setInstallable] = useState(!!window.__installPrompt);
  const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;

  useEffect(() => {
    storageEstimate().then(setStorage);
    navigator.storage?.persisted?.().then(setPersisted).catch(() => setPersisted(null));
    const h = () => setInstallable(true);
    window.addEventListener('installprompt-ready', h);
    return () => window.removeEventListener('installprompt-ready', h);
  }, []);

  const counts = pageCounts();
  const kurz: Record<(typeof BEREICHE)[number]['id'], string> = {
    ai: s.aiKey ? `Eingerichtet, ${AI_MODELS.find((m) => m.id === s.aiModel)?.label.replace(/ \(.*/, '') ?? s.aiModel}` : 'Noch nicht eingerichtet',
    seiten: counts.total ? (s.pageKey ? `${counts.loaded} von ${counts.total} auf dem Gerät` : 'Code eingeben') : 'Noch keine vorhanden',
    lernen: s.name || 'Karten pro Tag, Töne, Animationen',
    vorlesen: `Stimme, ${s.ttsRate.toLocaleString('de-DE')}× Tempo`,
    daten: 'Lernstand sichern oder löschen',
    sync: s.syncUrl ? 'Eingerichtet' : 'Lernstand abgleichen',
    app: standalone ? 'Läuft als App' : 'Auf den Startbildschirm legen',
  };
  const doExport = () => {
    const url = URL.createObjectURL(exportData());
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindora-sicherung-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <>
      <TopBar title={bereich?.t ?? 'Einstellungen'} backTo={bereich ? '/settings' : '/profile'} />
      <div className="page narrow stack-lg">
        {!bereich && (
          <div className="rows">
            {BEREICHE.map((b) => (
              <button key={b.id} className="rowitem" onClick={() => navigate(`/settings?s=${b.id}`)}>
                <b.icon size={20} color="var(--accent)" />
                <div className="grow"><div className="t">{b.t}</div><div className="d">{kurz[b.id]}</div></div>
                <ChevronRight size={18} />
              </button>
            ))}
            <button className="rowitem" onClick={() => navigate('/library')}>
              <Library size={20} color="var(--accent)" />
              <div className="grow"><div className="t">Stoff von Claude</div><div className="d">Gelöschte Fächer zurückholen</div></div>
              <ChevronRight size={18} />
            </button>
          </div>
        )}
        {s0 === 'seiten' && (
          <section className="card stack">
            <p className="small muted">
              Das sind die Seiten, die du Claude zum Lernen geschickt hast. Weil die App öffentlich im Netz liegt, sind sie verschlüsselt. Mit deinem Code werden sie lesbar und bleiben dann auch offline auf diesem Gerät.
            </p>
            {counts.total > 0 && <div className="bold">{counts.loaded} von {counts.total} Seiten auf dem Gerät{seiten.busy ? ' – lädt …' : ''}</div>}
            {!counts.total && <div className="bold">Noch keine Originalseiten vorhanden</div>}
            {seiten.error && <div className="callout achtung small"><div>{PAGE_ERROR[seiten.error]}</div></div>}
            {s.pageKey && seiten.error !== 'code-falsch' ? (
              <div className="row wrap">
                {counts.loaded < counts.total && <button className="btn primary" disabled={seiten.busy} onClick={() => downloadPages()}><Download size={16} /> Jetzt laden</button>}
                <button className="btn" onClick={() => updateSettings({ pageKey: '' })}>Anderen Code eingeben</button>
              </div>
            ) : (
              <>
                <span className="small">Der Code steht auf deinem PC im Mindora-Ordner in der Datei <b>seiten-schluessel.txt</b>.</span>
                <PageKeyForm />
              </>
            )}
          </section>
        )}
        {s0 === 'lernen' && (
        <section className="card stack">
          <div className="field">
            <label>Dein Name</label>
            <input className="input" value={s.name} onChange={(e) => updateSettings({ name: e.target.value })} />
          </div>
          <div className="field">
            <label>Neue Karteikarten pro Tag</label>
            <Segmented value={s.newCardsPerDay} onChange={(v) => updateSettings({ newCardsPerDay: v })} options={[5, 10, 15, 25, 40].map((v) => ({ value: v, label: String(v) }))} />
          </div>
          <div className="field">
            <label>Prüfung bestanden ab</label>
            <Segmented value={s.examPassPercent} onChange={(v) => updateSettings({ examPassPercent: v })} options={[50, 60, 70, 80, 90].map((v) => ({ value: v, label: `${v} %` }))} />
          </div>
          <Switch checked={s.sound} onChange={(v) => updateSettings({ sound: v })} label="Soundeffekte" />
          <Switch checked={s.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} label="Animationen reduzieren" />
        </section>
        )}

        {s0 === 'vorlesen' && (
        <section className="card stack">
          {!tts.s.supported && <div className="callout achtung small"><div>Dein Browser unterstützt keine Sprachausgabe.</div></div>}
          <div className="field">
            <label>Standard-Geschwindigkeit</label>
            <Segmented value={s.ttsRate} onChange={(v) => tts.setRate(v)} options={RATES.map((r) => ({ value: r, label: `${r.toLocaleString('de-DE')}×` }))} />
          </div>
          <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => setVoices(true)}><Mic2 size={16} /> Stimme wählen ({tts.s.voices.length} verfügbar)</button>
          <Switch checked={s.ttsAutoNext} onChange={(v) => updateSettings({ ttsAutoNext: v })} label={<>Automatisch mit dem nächsten Kapitel weitermachen<div className="tiny muted">Ideal für längere Busfahrten</div></>} />
          <Switch checked={s.ttsFollow} onChange={(v) => updateSettings({ ttsFollow: v })} label="Beim Vorlesen mitscrollen" />
          <Switch checked={s.ttsWakeLock} onChange={(v) => updateSettings({ ttsWakeLock: v })} label={<>Bildschirm beim Vorlesen anlassen<div className="tiny muted">Manche Handys stoppen die Sprachausgabe bei gesperrtem Bildschirm</div></>} />
          <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => tts.speakOnce('Hallo! So klingt die Vorlesefunktion von Mindora.')}>Probe hören</button>
        </section>
        )}

        {s0 === 'ai' && (
        <section className="card stack">
          <p className="small muted">
            Mit einem eigenen Schlüssel antwortet Claude direkt in der App, kennt das Kapitel, in dem du gerade bist, und macht auf Wunsch Fragen daraus.
          </p>
          {!s.aiKey && (
            <ol className="small" style={{ marginBottom: 0, paddingLeft: 20, lineHeight: 1.7 }}>
              <li>Öffne die Claude Console und melde dich an. Das ist ein eigenes Konto, getrennt von claude.ai.</li>
              <li>Lade unter „Billing“ etwas Guthaben auf und stelle dort ein Ausgabenlimit ein.</li>
              <li>Erstelle unter „API keys“ einen Schlüssel und füge ihn hier ein.</li>
            </ol>
          )}
          {!s.aiKey && <a className="btn" href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer"><ExternalLink size={16} /> Claude Console öffnen</a>}
          <div className="field">
            <label>API-Schlüssel</label>
            <input className="input" type="password" autoComplete="off" value={s.aiKey} placeholder="sk-ant-…" onChange={(e) => { updateSettings({ aiKey: e.target.value.trim() }); setKeyTest(null); }} />
          </div>
          <div className="field">
            <label>Modell</label>
            <select className="select" value={s.aiModel} onChange={(e) => updateSettings({ aiModel: e.target.value })}>
              {AI_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
          </div>
          <div className="row">
            <button className="btn sm" disabled={!s.aiKey || !online} onClick={async () => { setKeyTest('Teste …'); try { const r = await testAiKey(); setKeyTest(`Klappt. Claude antwortet: ${r || 'OK'}`); } catch (e: any) { setKeyTest(aiErrorText(e)); } }}>Verbindung testen</button>
            {keyTest && <span className="small muted">{keyTest}</span>}
          </div>
          <p className="tiny muted">
            Jede Frage kostet etwas Guthaben. Der Schlüssel bleibt nur auf diesem Gerät und wird weder abgeglichen noch mitgesichert. Deine Frage und der Text des Kapitels gehen an Anthropic; bei Claude Opus 5.6 werden sie dort 30 Tage gespeichert.
          </p>
        </section>
        )}

        {s0 === 'sync' && (
        <section className="card stack">
          <p className="small muted">
            Alles wird lokal gespeichert und funktioniert offline. Optional kannst du mehrere Geräte über deinen eigenen Sync-Server abgleichen (im Projekt enthalten: <code>npm run sync-server</code>). Sobald eine Verbindung besteht, wird automatisch synchronisiert.
          </p>
          <div className="field">
            <label>Server-Adresse</label>
            <input className="input" value={s.syncUrl} placeholder="https://mein-server.de:8787" onChange={(e) => updateSettings({ syncUrl: e.target.value.trim() })} />
          </div>
          <div className="field">
            <label>Zugangsschlüssel (falls gesetzt)</label>
            <input className="input" type="password" value={s.syncToken} onChange={(e) => updateSettings({ syncToken: e.target.value })} />
          </div>
          <div className="row wrap">
            <button className="btn sm" disabled={!s.syncUrl || sync.phase === 'syncing'} onClick={() => syncNow()}><RefreshCw size={15} /> Jetzt synchronisieren</button>
            <span className={`chip tiny ${sync.phase === 'error' ? 'error' : sync.phase === 'idle' ? 'success' : sync.phase === 'offline' ? 'warning' : ''}`}>
              {sync.phase === 'off' ? 'nicht eingerichtet' : sync.phase === 'syncing' ? 'synchronisiert …' : sync.phase === 'error' ? `Fehler: ${sync.message}` : sync.phase === 'offline' ? 'wartet auf Internet' : 'aktuell'}
              {sync.last ? ` · zuletzt ${relTime(sync.last)}` : ''}
            </span>
          </div>
        </section>
        )}

        {s0 === 'daten' && (
        <section className="card stack">
          <div className="small">
            <div className="row between"><span>Verbindung</span><b style={{ color: online ? 'var(--success)' : 'var(--warning)' }}>{online ? 'online' : 'offline'}</b></div>
            <div className="row between"><span>Gespeichert</span><b>{storage ? `${(storage.usage / 1024 / 1024).toFixed(1)} MB von ${(storage.quota / 1024 / 1024 / 1024).toFixed(1)} GB` : '–'}</b></div>
            <div className="row between"><span>Dauerhafter Speicher</span><b>{persisted === null ? 'unbekannt' : persisted ? 'aktiv' : 'nicht garantiert'}</b></div>
            <div className="row between"><span>Inhalte</span><b>{Object.keys(app.nodes).length} Kapitel · {Object.keys(app.questions).length} Fragen · {Object.keys(app.cards).length} Karten · {Object.keys(app.materials).length} Materialien</b></div>
          </div>
          {!persisted && <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={async () => { const ok = await requestPersistence(); setPersisted(ok); toast(ok ? 'Daten werden dauerhaft gespeichert' : 'Der Browser hat abgelehnt – installiere die App für dauerhaften Speicher', ok ? 'success' : 'info'); }}>Dauerhaften Speicher anfordern</button>}
          <div className="row wrap">
            <button className="btn sm" onClick={doExport}><Download size={15} /> Sicherung exportieren</button>
            <button className="btn sm" onClick={() => fileRef.current?.click()}><Upload size={15} /> Sicherung importieren</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const n = await importData(f);
                toast(`${n} Einträge importiert`, 'success');
              } catch (err: any) {
                toast(err?.message ?? 'Import fehlgeschlagen', 'error');
              }
              e.target.value = '';
            }} />
          </div>
          <span className="hint">Die Sicherung enthält Inhalte, Lernstand und Statistiken (ohne Schlüssel, Codes und Original-Dateien von PDFs/Bildern).</span>
        </section>
        )}

        {s0 === 'app' && (
        <section className="card stack">
          {standalone ? (
            <p className="small muted">Mindora läuft bereits als installierte App.</p>
          ) : installable ? (
            <button className="btn primary" style={{ alignSelf: 'flex-start' }} onClick={async () => { const p = window.__installPrompt; p?.prompt(); await p?.userChoice; window.__installPrompt = undefined; setInstallable(false); }}>Auf diesem Gerät installieren</button>
          ) : (
            <p className="small muted">
              Android/Chrome: Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“. iPhone/iPad (Safari): Teilen-Symbol → „Zum Home-Bildschirm“. Danach startet Mindora wie eine normale App – auch ohne Internet.
            </p>
          )}
        </section>
        )}

        {s0 === 'daten' && (
        <section className="card stack" style={{ borderColor: 'rgba(255,92,122,0.3)' }}>
          <h2 style={{ color: 'var(--error)' }}>Alles löschen</h2>
          <button className="btn danger" style={{ alignSelf: 'flex-start' }} onClick={async () => {
            if (await confirmDialog('Wirklich ALLE Daten auf diesem Gerät löschen? Fächer, Lernstand, Materialien und Statistiken gehen verloren. Exportiere vorher eine Sicherung.', { danger: true, ok: 'Alles löschen' })) {
              tts.stop();
              await resetAll();
              location.hash = '#/';
              location.reload();
            }
          }}><Trash2 size={16} /> Alle Daten löschen</button>
        </section>
        )}
        {!bereich && <p className="tiny muted center">Mindora 2.0 · alle Daten bleiben auf deinem Gerät{state.profile.lastSync ? ` · zuletzt synchronisiert ${relTime(state.profile.lastSync)}` : ''}</p>}
      </div>
      <VoiceSheet open={voices} onClose={() => setVoices(false)} />
    </>
  );
}
