// Klausurthema (Liste seiner Kapitel) oder Kapitel (alle Lernwege auf einen Blick).
// Mit ?tab=… die Verwaltung von Fragen, Karten, Aufgaben und eigenem Material.
import { useState } from 'react';
import { AlertTriangle, BookOpen, Brain, ChevronRight, GraduationCap, Headphones, Heart, MoreHorizontal, Pencil, PencilRuler, Plus, ScanText, Sparkles, Upload, Zap } from 'lucide-react';
import { childrenOf, nodePath, upsert, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { nodeStats, ownNodeStats } from '../lib/progress';
import { angefangeneRunde, holePruefung, rundenAdresse } from '../lib/offen';
import { hoereKapitel } from '../lib/tts';
import { isDue, isNew } from '../lib/srs';
import { plain } from '../lib/text';
import { pagesFor } from '../lib/pages';
import { Dots, Empty, IconTile, Segmented, TopBar, MasteryBar } from '../components/ui';
import { Inline } from '../components/RichText';
import { CardEditor, ExerciseEditor, QuestionEditor } from './Editors';
import { NodeMenu, setArchived } from './Subjects';
import { MaterialUpload } from './Materials';
import type { Card, Exercise, Question } from '../lib/types';

type Tab = 'questions' | 'cards' | 'exercises' | 'materials';

export function TopicPage({ id }: { id: string }) {
  const app = useStore();
  const route = useRoute();
  const node = app.nodes[id];
  const [menu, setMenu] = useState(false);
  const tab = (route.query.get('tab') as Tab) || 'questions';
  const setTab = (t: Tab) => navigate(`/topic/${id}?tab=${t}`, { replace: true });
  const [qEdit, setQEdit] = useState<{ open: boolean; q?: Question }>({ open: false });
  const [cEdit, setCEdit] = useState<{ open: boolean; c?: Card }>({ open: false });
  const [eEdit, setEEdit] = useState<{ open: boolean; e?: Exercise }>({ open: false });
  const [upload, setUpload] = useState(false);
  if (!node) return <><TopBar title="Kapitel" /><div className="page"><Empty title="Kapitel nicht gefunden" action={<button className="btn" onClick={() => navigate('/subjects')}>Zur Übersicht</button>} /></div></>;
  const subject = app.subjects[node.subjectId];
  const path = nodePath(id);
  const parent = path.length > 1 ? path[path.length - 2] : null;
  const kids = childrenOf(node.subjectId, id);
  const st = nodeStats(id);
  const own = ownNodeStats(id);
  const questions = Object.values(app.questions).filter((q) => q.nodeId === id);
  const cards = Object.values(app.cards).filter((c) => c.nodeId === id);
  const exercises = Object.values(app.exercises).filter((e) => e.nodeId === id);
  const materials = Object.values(app.materials).filter((m) => m.nodeId === id);
  const hasLesson = node.blocks.length > 0;
  const progress = app.progress[id];
  const listen = () => {
    hoereKapitel(id);
    navigate(`/learn/${id}`);
  };
  const { pages } = pagesFor(id);
  const thema = path[0];
  const ganzesThema = kids.length > 0;
  const zurueck = parent ? `/topic/${parent.id}` : '/subjects';

  if (!route.query.get('tab')) {
    const runde = angefangeneRunde(id);
    // Alle Lernwege dieses Kapitels – frei wählbar, keine feste Reihenfolge
    const wege = [
      { key: 'learn', icon: BookOpen, t: progress?.readBlocks.length && !progress.completed ? 'Weiterlesen' : 'Lesen', d: hasLesson ? (progress?.completed ? 'gelesen' : `${own.readBlocks} von ${own.blocks} Abschnitten`) : 'Selbst schreiben', go: () => navigate(hasLesson ? `/learn/${id}` : `/edit/${id}`), off: false },
      { key: 'quiz', icon: Zap, t: 'Fragen', d: runde ? 'angefangen' : st.questions ? `${st.mastered} von ${st.questions} sicher` : 'keine', go: () => navigate(runde ? rundenAdresse(runde) : `/quiz/${id}`), off: !st.questions },
      { key: 'cards', icon: Brain, t: 'Karteikarten', d: st.cards ? `${st.dueCards} fällig, ${st.newCards} neu` : 'keine', go: () => navigate(`/cards/${id}`), off: !st.cards },
      { key: 'pages', icon: ScanText, t: 'Originalseiten', d: pages.length ? `${pages.length} ${pages.length === 1 ? 'Seite' : 'Seiten'}` : 'keine', go: () => navigate(`/pages/${id}`), off: !pages.length },
      { key: 'listen', icon: Headphones, t: 'Anhören', d: !hasLesson ? 'keine Lektion' : progress?.satz ? 'angefangen' : 'Lektion vorlesen', go: listen, off: !hasLesson },
      { key: 'ai', icon: Sparkles, t: 'Claude fragen', d: 'Erklären lassen', go: () => navigate(`/assistant?node=${id}`), off: false },
      { key: 'practice', icon: PencilRuler, t: 'Aufgaben', d: st.exercises ? `${st.exercises} mit Lösungsweg` : 'keine', go: () => navigate(`/practice/${id}`), off: !st.exercises },
      { key: 'exam', icon: GraduationCap, t: 'Prüfung', d: holePruefung(id) ? 'angefangen' : 'Mit Zeitlimit', go: () => navigate(`/exam?scope=${id}`), off: st.questions < 3 },
    ];
    return (
      <>
        <TopBar
          title={node.title}
          sub={path.length > 1 ? path.slice(0, -1).map((p) => p.title).join(' › ') : subject?.name}
          backTo={zurueck}
          right={
            <>
              <button className="iconbtn" aria-label={node.favorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren'} onClick={() => upsert('nodes', { ...node, favorite: !node.favorite })}>
                <Heart size={20} fill={node.favorite ? '#ff5c8a' : 'none'} color={node.favorite ? '#ff5c8a' : 'currentColor'} />
              </button>
              <button className="iconbtn" aria-label="Aktionen" onClick={() => setMenu(true)}><MoreHorizontal size={20} /></button>
            </>
          }
        />
        <div className="page narrow stack-lg">
          {thema.archived && (
            <div className="card row">
              <span className="grow small">Dieses Thema liegt im Archiv und zählt beim Üben nicht mit.</span>
              <button className="btn sm" onClick={() => setArchived(thema, false)}>Zurückholen</button>
            </div>
          )}
          {st.questions > 0 && (
            <div>
              <div className="row between small" style={{ marginBottom: 8 }}>
                <span className="bold">{st.mastered} von {st.questions} Fragen sicher</span>
                {st.wrong > 0 && <button className="link small" onClick={() => navigate(`/quiz/${id}?mode=mistakes`)}>{st.wrong} Fehler üben</button>}
              </div>
              <MasteryBar mastered={st.mastered} once={st.once} wrong={st.wrong} total={st.questions} />
            </div>
          )}
          {ganzesThema ? (
            <>
              <div>
                <div className="section-head"><h2>Kapitel</h2></div>
                <div className="rows">
                  {hasLesson && <button className="rowitem" onClick={() => navigate(`/learn/${id}`)}><BookOpen size={20} color="var(--accent)" /><div className="grow"><div className="t">Einleitung lesen</div></div><ChevronRight size={18} /></button>}
                  {kids.map((k, i) => {
                    const ks = nodeStats(k.id);
                    const gelesen = !k.blocks.length || !!app.progress[k.id]?.completed;
                    const fertig = gelesen && ks.mastered === ks.questions && ks.questions + ks.blocks > 0;
                    const angefangen = ks.progress > 0;
                    return (
                      <button key={k.id} className="rowitem" onClick={() => navigate(`/topic/${k.id}`)}>
                        <span className={`stand ${fertig ? 'fertig' : angefangen ? 'laeuft' : ''}`}>{fertig ? '✓' : i + 1}</span>
                        <div className="grow">
                          <div className="t">{k.title}{k.difficult && <AlertTriangle size={13} color="#ffb547" style={{ marginLeft: 6 }} />}</div>
                          <div className="d">{k.blocks.length ? (gelesen ? 'gelesen' : angefangen ? 'angefangen' : 'noch nicht gelesen') : `${childrenOf(k.subjectId, k.id).length} Kapitel`}{ks.questions ? ` · ${ks.mastered}/${ks.questions} sicher` : ''}</div>
                        </div>
                        <ChevronRight size={18} />
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="section-head"><h2>Ganzes Thema</h2></div>
                <div className="tiles">
                  {wege.filter((w) => ['quiz', 'cards', 'pages', 'exam', 'ai'].includes(w.key) || (w.key === 'practice' && !w.off)).filter((w) => w.key !== 'pages' || !w.off).map((w) => (
                    <button key={w.key} className="tile" disabled={w.off} onClick={w.go}><w.icon size={21} /><div><div className="t">{w.t}</div><div className="d">{w.d}</div></div></button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="tiles">
              {wege.map((w) => (
                <button key={w.key} className="tile" disabled={w.off} onClick={w.go}><w.icon size={21} /><div><div className="t">{w.t}</div><div className="d">{w.d}</div></div></button>
              ))}
            </div>
          )}
        </div>
        <NodeMenu node={node} open={menu} onClose={() => setMenu(false)} />
      </>
    );
  }

  return (
    <>
      <TopBar title="Verwalten" sub={node.title} backTo={`/topic/${id}`} />
      <div className="page stack">
        <div>
          <div className="hscroll" style={{ marginBottom: 12 }}>
            <Segmented value={tab} onChange={setTab} options={[
              { value: 'questions', label: `Fragen ${questions.length}` },
              { value: 'cards', label: `Karten ${cards.length}` },
              { value: 'exercises', label: `Aufgaben ${exercises.length}` },
              { value: 'materials', label: `Material ${materials.length}` },
            ]} />
          </div>
          <div className="card flat" style={{ padding: 8 }}>
            {tab === 'questions' && (
              <>
                <div className="row between" style={{ padding: '4px 6px 8px' }}>
                  <span className="tiny muted">Punkte: grün = sicher (2× richtig in Folge), gelb = 1× richtig, rot = zuletzt falsch</span>
                  <button className="btn sm primary" onClick={() => setQEdit({ open: true })}><Plus size={15} /> Frage</button>
                </div>
                <div className="list">
                  {questions.map((q) => {
                    const s = app.qstats[q.id];
                    return (
                      <div key={q.id} className="list-item" onClick={() => setQEdit({ open: true, q })}>
                        <Dots box={s ? (s.lastCorrect ? Math.min(3, s.box) : 0) : null} />
                        <div className="grow small ellipsis"><Inline text={q.prompt.split('\n')[0]} /></div>
                        <span className="chip tiny">{['', 'leicht', 'mittel', 'schwer'][q.difficulty]}</span>
                        <Pencil size={14} className="muted" />
                      </div>
                    );
                  })}
                  {!questions.length && <Empty icon="target" title="Noch keine Fragen" text="Lege Fragen an oder lass sie von Claude aus deinem Material erzeugen." />}
                </div>
              </>
            )}
            {tab === 'cards' && (
              <>
                <div className="row between" style={{ padding: '4px 6px 8px' }}>
                  <span className="tiny muted">{cards.filter((c) => isDue(c.srs)).length} fällig · {cards.filter((c) => isNew(c.srs)).length} neu</span>
                  <button className="btn sm primary" onClick={() => setCEdit({ open: true })}><Plus size={15} /> Karte</button>
                </div>
                <div className="list">
                  {cards.map((c) => (
                    <div key={c.id} className="list-item" onClick={() => setCEdit({ open: true, c })}>
                      <div className="grow">
                        <div className="small bold ellipsis"><Inline text={c.front.split('\n')[0]} /></div>
                        <div className="tiny muted ellipsis">{plain(c.back.split('\n')[0])}</div>
                      </div>
                      <span className="chip tiny">{isNew(c.srs) ? 'neu' : c.srs.interval >= 7 ? 'gefestigt' : `${c.srs.interval} T.`}</span>
                    </div>
                  ))}
                  {!cards.length && <Empty icon="cards" title="Noch keine Karteikarten" />}
                </div>
              </>
            )}
            {tab === 'exercises' && (
              <>
                <div className="row between" style={{ padding: '4px 6px 8px' }}>
                  <span className="tiny muted">Aufgaben mit Rechenweg-Prüfung und Tipps</span>
                  <button className="btn sm primary" onClick={() => setEEdit({ open: true })}><Plus size={15} /> Aufgabe</button>
                </div>
                <div className="list">
                  {exercises.map((e) => (
                    <div key={e.id} className="list-item" onClick={() => setEEdit({ open: true, e })}>
                      <PencilRuler size={16} className="muted" />
                      <div className="grow small ellipsis"><Inline text={e.title ?? e.prompt} /></div>
                      <span className="chip tiny">{['', 'leicht', 'mittel', 'schwer'][e.difficulty]}</span>
                    </div>
                  ))}
                  {!exercises.length && <Empty icon="pencil" title="Noch keine Übungsaufgaben" />}
                </div>
              </>
            )}
            {tab === 'materials' && (
              <>
                <div className="row between" style={{ padding: '4px 6px 8px' }}>
                  <span className="tiny muted">Eigene Texte, PDFs und Bilder zu diesem Kapitel</span>
                  <button className="btn sm primary" onClick={() => setUpload(true)}><Upload size={15} /> Hinzufügen</button>
                </div>
                <div className="list">
                  {materials.map((m) => (
                    <div key={m.id} className="list-item" onClick={() => navigate(`/material/${m.id}`)}>
                      <IconTile icon={m.kind === 'image' ? 'palette' : m.kind === 'pdf' ? 'book' : 'pencil'} color="#38bdf8" size="sm" />
                      <div className="grow">
                        <div className="small bold ellipsis">{m.title}</div>
                        <div className="tiny muted">{m.kind.toUpperCase()} · {m.text.length.toLocaleString('de-DE')} Zeichen</div>
                      </div>
                    </div>
                  ))}
                  {!materials.length && <Empty icon="book" title="Kein Material" text="Lade Mitschriften, Arbeitsblätter (PDF) oder Fotos hoch. Claude kann sich darauf beziehen." />}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <QuestionEditor open={qEdit.open} question={qEdit.q} nodeId={id} onClose={() => setQEdit({ open: false })} />
      <CardEditor open={cEdit.open} card={cEdit.c} nodeId={id} onClose={() => setCEdit({ open: false })} />
      <ExerciseEditor open={eEdit.open} exercise={eEdit.e} nodeId={id} onClose={() => setEEdit({ open: false })} />
      <MaterialUpload open={upload} onClose={() => setUpload(false)} subjectId={node.subjectId} nodeId={id} />
    </>
  );
}
