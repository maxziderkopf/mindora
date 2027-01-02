// Inhalt der Seitenleiste: Fächer → Klausurthemen → Kapitel. Alles startet zugeklappt, die Pfeile klappen auf.
// Wohin ein Eintrag führt, hängt vom Abschnitt ab: beim Üben wählt er aus, was geübt wird, in einer Lektion
// wechselt er direkt zur anderen Lektion, sonst öffnet er das Thema. Oben steht das Suchfeld.
import { useEffect, useState } from 'react';
import { ChevronRight, Layers } from 'lucide-react';
import { childrenOf, nodePath, state, useStore } from '../lib/store';
import { useRoute } from '../lib/router';
import { Suche } from './Suche';
import { IconTile } from './ui';
import type { TopicNode } from '../lib/types';

const UEBEN = ['review', 'exam', 'practice'];

export function Themenliste({ link }: { link: (to: string) => object }) {
  const app = useStore();
  const { path, parts, query } = useRoute();
  const [offen, setOffen] = useState<Record<string, boolean>>({});
  // Aus der Suche geöffnete Seiten tragen den Suchtext in der Adresse: Dort bleiben die Treffer stehen, überall sonst ist das Feld leer.
  const suchtext = query.get('suche') ?? '';
  const [text, setText] = useState(suchtext);
  useEffect(() => setText(suchtext), [path, suchtext]);
  const seite = parts[0] ?? '';
  const ueben = UEBEN.includes(seite);
  const hier = (ueben ? query.get('scope') ?? parts[1] : parts[1]) ?? (seite === 'review' ? 'all' : '');
  const pfad = app.nodes[hier] ? [app.nodes[hier].subjectId, ...nodePath(hier).map((n) => n.id)] : [];
  const faecher = Object.values(app.subjects).sort((a, b) => a.order - b.order);

  // Markiert ist, wo man gerade ist. Steckt das in einem zugeklappten Fach oder Thema, ist dieses markiert.
  const marke = (id: string) => (id === hier ? ('page' as const) : pfad.includes(id) && !offen[id] ? ('true' as const) : undefined);
  const eintrag = (id: string) => ({ ...link(ueben ? `/review?scope=${id}` : `/topic/${id}`), 'aria-current': marke(id) });
  const kapitelLink = (n: TopicNode) => (seite === 'learn' && n.blocks.length ? { ...eintrag(n.id), ...link(`/learn/${n.id}`) } : eintrag(n.id));
  const pfeil = (id: string, name: string) => (
    <button aria-label={name} aria-expanded={!!offen[id]} onClick={() => setOffen({ ...offen, [id]: !offen[id] })}>
      <ChevronRight size={20} className={`twisty ${offen[id] ? 'open' : ''}`} />
    </button>
  );

  return (
    <nav className="themen" aria-label={ueben ? 'Was willst du üben?' : 'Fächer und Themen'}>
      <Suche text={text} onText={setText} link={link}>
        <div className="section-label">{ueben ? 'Was willst du üben?' : 'Fächer'}</div>
        {ueben && faecher.length > 0 && (
          <a {...link('/review')} className="fach" aria-current={hier === 'all' ? 'page' : undefined}><span className="alles"><Layers size={17} /></span> Alles gemischt</a>
        )}
        {faecher.map((s) => {
          const themen = childrenOf(s.id, null).filter((n) => !n.archived);
          return (
            <div key={s.id}>
              <div className="zeile">
                <a {...link(ueben ? `/review?scope=${s.id}` : `/subject/${s.id}`)} className="fach" aria-current={marke(s.id)}>
                  <IconTile icon={s.icon} color={s.color} size="sm" /> {s.name}
                </a>
                {themen.length > 0 && pfeil(s.id, `Themen von ${s.name}`)}
              </div>
              {offen[s.id] && themen.map((t) => {
                const kapitel = childrenOf(s.id, t.id);
                return (
                  <div key={t.id}>
                    <div className="zeile">
                      <a {...(kapitel.length ? eintrag(t.id) : kapitelLink(t))} className="thema">{t.title}</a>
                      {kapitel.length > 0 && pfeil(t.id, `Kapitel von ${t.title}`)}
                    </div>
                    {offen[t.id] && kapitel.map((k) => (
                      <a key={k.id} {...kapitelLink(k)} className="kapitel">
                        <i className={state.progress[k.id]?.completed ? 'fertig' : ''} />{k.title}
                      </a>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
        {!faecher.length && <div className="small muted" style={{ padding: '6px 12px' }}>Noch keine Fächer da.</div>}
      </Suche>
    </nav>
  );
}
