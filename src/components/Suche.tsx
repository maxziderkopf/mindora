// Suchfeld für Fächer, Themen und Kapitel, mit Treffern schon beim Tippen. Steht nichts drin, bleibt der normale Inhalt darunter stehen.
import { useDeferredValue, useMemo, useRef, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { useRoute } from '../lib/router';
import { useStore } from '../lib/store';
import { suche } from '../lib/suchfeld';
import { IconTile } from './ui';

export function Suche({ text, onText, link, children }: { text: string; onText: (t: string) => void; link: (to: string) => object; children: ReactNode }) {
  const app = useStore();
  const hier = useRoute().parts[1];
  const feld = useRef<HTMLInputElement>(null);
  const gesucht = useDeferredValue(text);
  const ergebnis = useMemo(() => suche(gesucht), [gesucht, app.profile.installedPacks]);
  const markiert = (t: string) => t.split(ergebnis!.marke).map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s));

  return (
    <>
      <div className="suchfeld" role="search">
        <Search size={18} />
        <input
          ref={feld}
          className="input"
          type="search"
          placeholder="Suchen"
          aria-label="Thema oder Wort suchen"
          enterKeyHint="search"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') feld.current?.blur(); // schließt die Handy-Tastatur, dann sind alle Treffer zu sehen
            if (e.key === 'Escape' && text) {
              e.stopPropagation();
              onText('');
            }
          }}
        />
        {text && <button className="iconbtn" aria-label="Suche leeren" onClick={() => { onText(''); feld.current?.focus(); }}><X size={18} /></button>}
      </div>
      {!ergebnis ? children : (
        <div className="funde" onTouchMove={() => feld.current?.blur()}>
          <div className="section-label" role="status">{ergebnis.gesamt === 1 ? '1 Treffer' : `${ergebnis.gesamt || 'Keine'} Treffer`}</div>
          {ergebnis.treffer.length > 0 && (
            <div className="rows">
              {ergebnis.treffer.map((t) => (
                <a key={t.id} {...link(t.adresse)} className="rowitem" aria-current={t.id === hier ? 'page' : undefined}>
                  <IconTile icon={t.fach.icon} color={t.fach.color} size="sm" />
                  <div className="grow">
                    <div className="t">{markiert(t.titel)}</div>
                    <div className="d">{t.wo}</div>
                    {t.text && <div className="zeile-text">{markiert(t.text)}</div>}
                  </div>
                </a>
              ))}
            </div>
          )}
          {!ergebnis.gesamt && <p className="small muted">Versuch es kürzer oder mit einem anderen Wort.</p>}
          {ergebnis.gesamt > ergebnis.treffer.length && <p className="small muted">Hier stehen die besten {ergebnis.treffer.length}. Schreib mehr, dann werden es weniger.</p>}
        </div>
      )}
    </>
  );
}
