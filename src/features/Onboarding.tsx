// Erster Start: Name, Tagesziel und Fächer auswählen.
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CATALOG } from '../content/catalog';
import { toast, updateProfile, updateSettings } from '../lib/store';
import { requestPersistence } from '../lib/db';
import { downloadPack } from './Library';
import { IconTile, Segmented } from '../components/ui';

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(50);
  const [packs, setPacks] = useState<Set<string>>(new Set(CATALOG.map((p) => p.id)));
  const [busy, setBusy] = useState(false);
  const finish = async () => {
    setBusy(true);
    updateSettings({ name: name.trim(), dailyGoal: goal });
    for (const p of CATALOG.filter((x) => packs.has(x.id))) {
      try {
        await downloadPack(p);
      } catch {
        toast(`„${p.name}“ konnte nicht geladen werden – später in der Bibliothek erneut versuchen.`, 'error');
      }
    }
    requestPersistence();
    updateProfile({ onboarded: true });
  };
  return (
    <div className="page narrow" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 }}>
      {step === 0 && (
        <div className="stack-lg center">
          <img
            src="./icon-512.png"
            alt="Mindora"
            width={128}
            height={128}
            style={{ margin: '0 auto', display: 'block', borderRadius: 32, boxShadow: '0 24px 60px -18px rgba(236,72,153,0.75)', animation: 'pop 0.6s var(--spring)' }}
          />
          <h1>Willkommen bei Mindora</h1>
          <p className="muted">Deine persönliche Lernplattform: Lektionen, Quiz, Karteikarten, Prüfungen, Vorlesen und ein Lernassistent – auch offline im Bus.</p>
          <button className="btn primary big block" onClick={() => setStep(1)}>Los geht’s <ArrowRight size={18} /></button>
        </div>
      )}
      {step === 1 && (
        <div className="stack-lg">
          <h1>Wie heißt du?</h1>
          <input className="input" autoFocus style={{ fontSize: '1.2rem', padding: 16 }} value={name} placeholder="Dein Vorname" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setStep(2)} />
          <div className="field">
            <label>Dein Tagesziel</label>
            <Segmented value={goal} onChange={setGoal} options={[{ value: 20, label: 'Locker' }, { value: 50, label: 'Normal' }, { value: 100, label: 'Ernsthaft' }, { value: 150, label: 'Intensiv' }]} />
            <span className="hint">{goal} XP pro Tag – etwa {Math.round(goal / 10)} richtige Antworten. Kannst du jederzeit ändern.</span>
          </div>
          <button className="btn primary big block" onClick={() => setStep(2)}>Weiter <ArrowRight size={18} /></button>
        </div>
      )}
      {step === 2 && (
        <div className="stack-lg">
          <h1>Womit möchtest du starten?</h1>
          <p className="muted">Fertige Beispielinhalte zum Ausprobieren. Eigene Fächer und Themen kannst du jederzeit anlegen.</p>
          <div className="stack">
            {CATALOG.map((p) => {
              const on = packs.has(p.id);
              return (
                <button key={p.id} className="card click" style={{ width: '100%', textAlign: 'left', borderColor: on ? p.color : undefined }} onClick={() => { const n = new Set(packs); on ? n.delete(p.id) : n.add(p.id); setPacks(n); }}>
                  <div className="row">
                    <IconTile icon={p.icon} color={p.color} />
                    <div className="grow">
                      <div className="bold">{p.name}</div>
                      <div className="tiny muted">{p.description}</div>
                    </div>
                    <div style={{ width: 28, height: 28, borderRadius: 9, border: '2px solid', borderColor: on ? p.color : 'var(--border-strong)', background: on ? p.color : 'transparent', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      {on && <Check size={18} color="#fff" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <button className="btn primary big block" disabled={busy} onClick={finish}>{busy ? 'Inhalte werden eingerichtet …' : 'Mindora starten'}</button>
        </div>
      )}
    </div>
  );
}
