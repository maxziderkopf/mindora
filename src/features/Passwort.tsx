// Sperrbildschirm: Erst nach dem richtigen Passwort startet die App dahinter.
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { istOffen, oeffne } from '../lib/passwort';

const FEHLER = {
  falsch: 'Das Passwort stimmt nicht. Achte auf große und kleine Buchstaben.',
  unsicher: 'Hier lässt sich das Passwort nicht prüfen. Öffne Mindora über die Adresse mit https.',
};

export function Passwort({ children }: { children: ReactNode }) {
  const [offen, setOffen] = useState(istOffen);
  const [wort, setWort] = useState('');
  const [sichtbar, setSichtbar] = useState(false);
  const [stand, setStand] = useState<'' | 'prueft' | keyof typeof FEHLER>('');
  const feld = useRef<HTMLInputElement>(null);
  if (offen) return children;

  const fehler = stand && stand !== 'prueft' ? FEHLER[stand] : '';
  const pruefen = async (e: FormEvent) => {
    e.preventDefault();
    if (!wort.trim() || stand === 'prueft') return;
    setStand('prueft');
    try {
      if (await oeffne(wort)) return setOffen(true);
      setStand('falsch');
    } catch {
      setStand('unsicher'); // crypto.subtle gibt es nur über https
    }
    feld.current?.focus();
  };
  return (
    <form className="page stack-lg tuer" onSubmit={pruefen}>
      <img src="./icon-v2-512.png" alt="" width={112} height={112} />
      <h1>Mindora</h1>
      {/* Über dem Feld: Darunter läge die Meldung auf dem Handy hinter der Tastatur */}
      <p id="passwort-hinweis" className={fehler ? 'fehler' : 'muted'} aria-live="assertive">
        {fehler || 'Gib das Passwort ein. Auf diesem Gerät brauchst du es nur einmal.'}
      </p>
      {/* Für Passwort-Manager: Sie speichern ein Passwort nur zusammen mit einem Namen */}
      <input type="text" name="username" autoComplete="username" value="Mindora" readOnly hidden />
      <div className="passwortfeld">
        <input
          ref={feld}
          className={`input ${fehler ? 'falsch' : ''}`}
          type={sichtbar ? 'text' : 'password'}
          name="password"
          aria-label="Passwort"
          aria-invalid={!!fehler}
          aria-describedby="passwort-hinweis"
          placeholder="Passwort"
          autoFocus
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          value={wort}
          onChange={(e) => {
            setWort(e.target.value);
            if (fehler) setStand('');
          }}
        />
        <button type="button" className="iconbtn" aria-label={sichtbar ? 'Passwort verbergen' : 'Passwort anzeigen'} onClick={() => setSichtbar(!sichtbar)}>
          {sichtbar ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      <button className="btn primary big block" disabled={!wort.trim() || stand === 'prueft'}>
        {stand === 'prueft' ? 'Einen Moment …' : <>Öffnen <ArrowRight size={18} /></>}
      </button>
    </form>
  );
}
