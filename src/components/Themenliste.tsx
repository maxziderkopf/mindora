// Inhalt der Seitenleiste: Fächer → Klausurthemen → Kapitel.
// Wohin ein Eintrag führt, hängt vom Abschnitt ab: beim Üben wählt er aus, was geübt wird, in einer Lektion
// wechselt er direkt zur anderen Lektion, sonst öffnet er das Thema.
import { useState } from 'react';
import { ChevronRight, Layers } from 'lucide-react';
import { childrenOf, nodePath, state, useStore } from '../lib/store';
import { useRoute } from '../lib/router';
import { IconTile } from './ui';
import type { TopicNode } from '../lib/types';

const UEBEN = ['review', 'exam', 'practice'];

export function Themenliste({ link }: { link: (to: string) => object }) {
  const app = useStore();
  const { parts, query } = useRoute();
  const [umgeklappt, setUmgeklappt] = useState<Record<string, boolean>>({});
  const seite = parts[0] ?? '';
  const ueben = UEBEN.includes(seite);
  const hier = (ueben ? query.get('scope') ?? parts[1] : parts[1]) ?? (seite === 'review' ? 'all' : '');
  const pfad = new Set(app.nodes[hier] ? nodePath(hier).map((n) => n.id) : []);
  const faecher = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const themenVon = (id: string) => childrenOf(id, null).filter((n) => !n.archived);
  const einziges = faecher.flatMap((s) => themenVon(s.id)).length === 1;

  const eintrag = (id: string) => ({ ...link(ueben ? `/review?scope=${id}` : `/topic/${id}`), 'aria-current': id === hier ? ('page' as const) : undefined });
  const kapitelLink = (n: TopicNode) => (seite === 'learn' && n.blocks.length ? { ...eintrag(n.id), ...link(`/learn/${n.id}`) } : eintrag(n.id));

  return (
    <nav className="themen" aria-label={ueben ? 'Was willst du üben?' : 'Fächer und Themen'}>
      <div className="section-label">{ueben ? 'Was willst du üben?' : 'Fächer'}</div>
      {ueben && faecher.length > 0 && (
        <a {...link('/review')} className="fach" aria-current={hier === 'all' ? 'page' : undefined}><span className="alles"><Layers size={17} /></span> Alles gemischt</a>
      )}
      {faecher.map((s) => (
        <div key={s.id} className="fachgruppe">
          <a {...link(ueben ? `/review?scope=${s.id}` : `/subject/${s.id}`)} className="fach" aria-current={s.id === hier ? 'page' : undefined}>
            <IconTile icon={s.icon} color={s.color} size="sm" /> {s.name}
          </a>
          {themenVon(s.id).map((t) => {
            const kapitel = childrenOf(s.id, t.id);
            const offen = umgeklappt[t.id] ?? (einziges || pfad.has(t.id));
            return (
              <div key={t.id}>
                <div className="thema">
                  <a {...(kapitel.length ? eintrag(t.id) : kapitelLink(t))}>{t.title}</a>
                  {kapitel.length > 0 && (
                    <button aria-label={`Kapitel von ${t.title}`} aria-expanded={offen} onClick={() => setUmgeklappt({ ...umgeklappt, [t.id]: !offen })}>
                      <ChevronRight size={18} className={`twisty ${offen ? 'open' : ''}`} />
                    </button>
                  )}
                </div>
                {offen && kapitel.map((k) => (
                  <a key={k.id} {...kapitelLink(k)} className="kapitel">
                    <i className={state.progress[k.id]?.completed ? 'fertig' : ''} />{k.title}
                  </a>
                ))}
              </div>
            );
          })}
        </div>
      ))}
      {!faecher.length && <div className="small muted" style={{ padding: '6px 12px' }}>Noch keine Fächer da.</div>}
    </nav>
  );
}
