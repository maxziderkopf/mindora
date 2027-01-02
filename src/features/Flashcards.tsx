// Karteikarten mit Spaced Repetition. Umdrehen per Tippen/Leertaste, Bewerten per Buttons, Tasten 1–4
// oder Wischen (rechts = Gut, links = Nochmal). "Nochmal"-Karten kommen in derselben Sitzung wieder.
// Der Pfeil oben holt die letzte Karte zurück, falls man sich vertippt hat.
import { useEffect, useRef, useState } from 'react';
import { Brain, RotateCcw, Undo2, Volume2, X, Pencil } from 'lucide-react';
import { remove, scopeLabel, scopeNodeIds, state, upsert, useStore, updateProfile } from '../lib/store';
import { navigate } from '../lib/router';
import { RATING_LABELS, abwechselnd, isDue, isNew, previewLabel, schedule, trenneRichtungen, type Rating } from '../lib/srs';
import { dayKey, record, startStudyTimer } from '../lib/activity';
import { sound } from '../lib/sound';
import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';
import type { Card, ID } from '../lib/types';
import { RichText } from '../components/RichText';
import { Empty, ProgressBar, Ring } from '../components/ui';
import { CardEditor } from './Editors';

export function buildSession(scope: string, extraNew = 0): Card[] {
  const ids = new Set(scopeNodeIds(scope));
  const cards = Object.values(state.cards).filter((c) => ids.has(c.nodeId));
  // schwierige Karten (viele Fehler) bevorzugt
  const due = cards.filter((c) => isDue(c.srs)).sort((a, b) => b.srs.lapses - a.srs.lapses || a.srs.due - b.srs.due);
  // Tageslimit für neue Karten
  const today = dayKey();
  const newToday = Object.values(state.events).filter((e) => e.type === 'card' && e.meta?.wasNew && dayKey(e.ts) === today).length;
  const limit = Math.max(0, state.profile.settings.newCardsPerDay - newToday) + extraNew;
  const neu = (c: Card) => isNew(c.srs);
  const heuteDran = cards.filter((c) => c.srs.last && dayKey(c.srs.last) === today);
  let frei = limit;
  return trenneRichtungen([...due, ...cards.filter(neu)], heuteDran)
    // reihum aus allen Fächern, sonst käme das zweite Fach erst dran, wenn das erste durch ist
    .flatMap((teil) => [...teil.filter((c) => !neu(c)), ...abwechselnd(teil.filter(neu), (c) => state.nodes[c.nodeId].subjectId)])
    .filter((c) => !neu(c) || frei-- > 0);
}

/** Stand vor einer Bewertung. */
interface Schritt {
  session: Card[];
  i: number;
  stats: { reviewed: number; again: number };
  karte: ID;
  srs: Card['srs'];
  ereignis: ID;
}

export function FlashcardsPage({ scope }: { scope: string }) {
  useStore();
  const [session, setSession] = useState<Card[]>(() => buildSession(scope));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ reviewed: 0, again: 0 });
  const [schritte, setSchritte] = useState<Schritt[]>([]);
  const [drag, setDrag] = useState(0);
  const [edit, setEdit] = useState(false);
  const start = useRef<number | null>(null);
  const label = scopeLabel(scope);
  const card = session[i] ? state.cards[session[i].id] ?? session[i] : undefined;
  const done = i >= session.length;

  useEffect(() => {
    updateProfile({ lastPosition: { route: `/cards/${scope}`, label: `Karteikarten: ${label}`, sub: 'Wiederholen', ts: Date.now() } });
    return startStudyTimer(state.nodes[scope] ? scope : undefined);
  }, []);

  const rate = (r: Rating) => {
    if (!card || !flipped) return;
    const wasNew = isNew(card.srs);
    const srs = schedule(card.srs, r);
    upsert('cards', { ...card, srs });
    const ereignis = record('card', { nodeId: card.nodeId, correct: r >= 2, meta: { rating: r, wasNew } }).id;
    setSchritte([...schritte, { session, i, stats, karte: card.id, srs: card.srs, ereignis }]);
    sound(r === 0 ? 'wrong' : 'flip');
    setStats((s) => ({ reviewed: s.reviewed + 1, again: s.again + (r === 0 ? 1 : 0) }));
    if (r === 0) {
      // Karte später in dieser Sitzung wiederholen
      const copy = [...session];
      copy.splice(Math.min(copy.length, i + 4), 0, { ...card, srs });
      setSession(copy);
    }
    setFlipped(false);
    setDrag(0);
    setI((v) => v + 1);
    tts.pause();
  };

  /** Vertippt: Die letzte Karte kommt zurück, als wäre sie nie bewertet worden – gleich mit der Antwort zum neu Bewerten. */
  const zurueckholen = () => {
    const letzter = schritte[schritte.length - 1];
    if (!letzter) return;
    const karte = state.cards[letzter.karte];
    if (karte) upsert('cards', { ...karte, srs: letzter.srs });
    remove('events', [letzter.ereignis]);
    setSchritte(schritte.slice(0, -1));
    setSession(letzter.session);
    setI(letzter.i);
    setStats(letzter.stats);
    setFlipped(true);
    setDrag(0);
    tts.pause();
  };

  const weitereKarten = () => {
    setSession(buildSession(scope, 10));
    setI(0);
    setStats({ reviewed: 0, again: 0 });
    setSchritte([]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (edit || (e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!flipped) {
          setFlipped(true);
          sound('flip');
        } else rate(2);
      }
      const n = parseInt(e.key, 10);
      if (flipped && n >= 1 && n <= 4) rate((n - 1) as Rating);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (done && stats.reviewed > 0) {
      sound('complete');
    }
  }, [done]);

  const speak = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    tts.speakOnce(toSpeech(text));
  };

  if (!session.length) {
    const ids = new Set(scopeNodeIds(scope));
    const total = Object.values(state.cards).filter((c) => ids.has(c.nodeId)).length;
    const remainingNew = Object.values(state.cards).filter((c) => ids.has(c.nodeId) && isNew(c.srs)).length;
    return (
      <div className="page narrow focus">
        <div className="row" style={{ paddingTop: 'var(--safe-t)' }}>
          <button className="iconbtn" aria-label="Schließen" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}><X size={22} /></button>
        </div>
        <Empty
          icon="brain"
          title={total ? 'Alles wiederholt! 🎉' : 'Keine Karteikarten'}
          text={total ? 'Für heute ist nichts mehr fällig. Dein Gedächtnis dankt dir – morgen geht es weiter.' : 'In diesem Bereich gibt es noch keine Karten.'}
          action={
            remainingNew > 0 ? (
              <button className="btn primary" onClick={weitereKarten}>
                Weitere neue Karten lernen
              </button>
            ) : undefined
          }
        />
      </div>
    );
  }

  if (done) {
    return (
      <div className="page narrow focus stack-lg">
        <div className="result-hero">
          <div className="big-emoji">🧠</div>
          <h1 style={{ marginTop: 10 }}>Sitzung geschafft!</h1>
          <p className="muted">{label}</p>
        </div>
        <div className="stat-tiles">
          <div className="stat-tile"><div className="v">{stats.reviewed}</div><div className="l">Wiederholungen</div></div>
          <div className="stat-tile" style={{ borderColor: 'rgba(255,92,122,0.5)' }}><div className="v" style={{ color: 'var(--error)' }}>{stats.again}</div><div className="l">nochmal</div></div>
          <div className="stat-tile"><div className="v">{stats.reviewed ? Math.round(((stats.reviewed - stats.again) / stats.reviewed) * 100) : 0}%</div><div className="l">gewusst</div></div>
        </div>
        <p className="small muted center">Die Karten kommen wieder, kurz bevor du sie vergessen würdest. Schwierige Karten siehst du öfter.</p>
        <div className="col">
          <button className="btn primary big block" onClick={weitereKarten}>
            <RotateCcw size={18} /> Weitere Karten
          </button>
          {schritte.length > 0 && <button className="btn block" onClick={zurueckholen}><Undo2 size={18} /> Letzte Karte zurückholen</button>}
          <button className="btn ghost block" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}>Fertig</button>
        </div>
      </div>
    );
  }

  const c = card!;
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = e.clientX;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (start.current !== null && flipped) setDrag(e.clientX - start.current);
  };
  const onPointerUp = () => {
    if (start.current === null) return;
    const d = drag;
    start.current = null;
    if (flipped && d > 90) return rate(2);
    if (flipped && d < -90) return rate(0);
    setDrag(0);
    if (Math.abs(d) < 8) {
      setFlipped(!flipped);
      sound('flip');
    }
  };
  const remaining = session.length - i;
  return (
    <>
      <div className="quiz-top">
        <button className="iconbtn" aria-label="Beenden" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}><X size={22} /></button>
        <ProgressBar value={i / session.length} thick />
        <button className="iconbtn" aria-label="Letzte Karte zurückholen" title="Letzte Karte zurückholen" disabled={!schritte.length} onClick={zurueckholen}><Undo2 size={20} /></button>
        <span className="chip tiny"><Brain size={12} /> {remaining}</span>
      </div>
      <div className="page narrow focus" style={{ paddingTop: 10 }}>
        <div className="row between tiny muted bold" style={{ marginBottom: 10 }}>
          <span>{state.nodes[c.nodeId]?.title}</span>
          <span>{isNew(c.srs) ? 'NEU' : c.srs.lapses > 1 ? `schwierig · ${c.srs.lapses}× vergessen` : `Intervall ${c.srs.interval} T.`}</span>
        </div>
        <div className="flash-wrap" style={{ position: 'relative' }}>
          <div className="swipe-hint" style={{ left: 10, background: 'var(--error)', opacity: drag < -30 ? Math.min(1, -drag / 90) : 0 }}>Nochmal</div>
          <div className="swipe-hint" style={{ right: 10, background: 'var(--success)', color: '#052', opacity: drag > 30 ? Math.min(1, drag / 90) : 0 }}>Gut</div>
          <div
            className={`flashcard ${flipped ? 'flipped' : ''}`}
            style={{ transform: `${flipped ? 'rotateY(180deg)' : ''} translateX(${flipped ? -drag : drag}px) rotate(${(flipped ? -drag : drag) / 30}deg)`, transition: start.current !== null ? 'none' : undefined, minHeight: 320 }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => { start.current = null; setDrag(0); }}
            role="button"
            aria-label={flipped ? 'Antwort, antippen zum Umdrehen' : 'Frage, antippen für die Antwort'}
          >
            <div className="flash-face">
              <span className="face-label">Frage</span>
              <div className="face-tools">
                <button className="iconbtn sm" aria-label="Vorlesen" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => speak(c.front, e)}><Volume2 size={16} /></button>
              </div>
              <div><RichText text={c.front} /></div>
              <div className="tiny muted" style={{ marginTop: 10 }}>Antippen zum Umdrehen</div>
            </div>
            <div className="flash-face back">
              <span className="face-label">Antwort</span>
              <div className="face-tools row" style={{ gap: 2 }}>
                <button className="iconbtn sm" aria-label="Bearbeiten" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); setEdit(true); }}><Pencil size={15} /></button>
                <button className="iconbtn sm" aria-label="Vorlesen" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => speak(c.back, e)}><Volume2 size={16} /></button>
              </div>
              <div className="small muted" style={{ fontWeight: 500 }}><RichText text={c.front} /></div>
              <div style={{ height: 1, width: '60%', background: 'var(--border-strong)' }} />
              <div><RichText text={c.back} /></div>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 22 }}>
          {flipped ? (
            <>
              <div className="tiny muted center" style={{ marginBottom: 8 }}>Wie gut wusstest du es?</div>
              <div className="rate-grid">
                {([0, 1, 2, 3] as Rating[]).map((r) => (
                  <button key={r} className={`rate-btn r${r}`} onClick={() => rate(r)}>
                    {RATING_LABELS[r]}
                    <small>{previewLabel(c.srs, r)}</small>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button className="btn primary big block" onClick={() => { setFlipped(true); sound('flip'); }}>Antwort zeigen</button>
          )}
          <div className="tiny muted center" style={{ marginTop: 12 }}>
            <span className="hide-sm">Tastatur: Leertaste = umdrehen · 1–4 = bewerten · </span>Wischen: → gut, ← nochmal
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          <Ring value={stats.reviewed ? (stats.reviewed - stats.again) / stats.reviewed : 0} size={40} stroke={5}><span className="tiny">{stats.reviewed}</span></Ring>
          <span className="small muted">heute in dieser Sitzung wiederholt</span>
        </div>
      </div>
      <CardEditor open={edit} card={c} nodeId={c.nodeId} onClose={() => setEdit(false)} />
    </>
  );
}
