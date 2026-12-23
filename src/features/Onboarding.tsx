// Erster Start: Begrüßung und Name. Themen kommen danach von Claude (/mindora) oder werden selbst angelegt.
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { updateProfile, updateSettings } from '../lib/store';
import { requestPersistence } from '../lib/db';

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const finish = () => {
    updateSettings({ name: name.trim() });
    requestPersistence();
    updateProfile({ onboarded: true });
  };
  return (
    <div className="page narrow" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingBottom: 40 }}>
      {step === 0 && (
        <div className="stack-lg center">
          <img
            src="./icon-v2-512.png"
            alt="Mindora"
            width={128}
            height={128}
            style={{ margin: '0 auto', display: 'block', borderRadius: 32, boxShadow: '0 24px 60px -18px rgba(56,150,248,0.75)', animation: 'pop 0.6s var(--spring)' }}
          />
          <h1>Willkommen bei Mindora</h1>
          <p className="muted">Deine persönliche Lernplattform: Lektionen, Quiz, Karteikarten, Prüfungen, Vorlesen und Claude als Lernhilfe. Auch offline im Bus.</p>
          <button className="btn primary big block" onClick={() => setStep(1)}>Los geht’s <ArrowRight size={18} /></button>
        </div>
      )}
      {step === 1 && (
        <div className="stack-lg">
          <h1>Wie heißt du?</h1>
          <input className="input" autoFocus style={{ fontSize: '1.2rem', padding: 16 }} value={name} placeholder="Dein Vorname" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && finish()} />
          <button className="btn primary big block" onClick={finish}>Mindora starten <ArrowRight size={18} /></button>
        </div>
      )}
    </div>
  );
}
