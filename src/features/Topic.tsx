// Themen-Übersicht: Fortschritt, Lernmodi, Unterkapitel und Verwaltung von Fragen, Karten, Aufgaben, Material.
import { useState } from 'react';
import { AlertTriangle, BookOpen, Brain, ChevronRight, GraduationCap, Headphones, Heart, MessageCircle, MoreHorizontal, Pencil, PencilRuler, Plus, Upload, Zap } from 'lucide-react';
import { childrenOf, nodePath, state, upsert, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { nodeStats, ownNodeStats } from '../lib/progress';
import { buildLessonTrack, tts } from '../lib/tts';
import { isDue, isNew } from '../lib/srs';
import { plain, truncate } from '../lib/text';
import { Dots, Empty, IconTile, ProgressBar, Ring, Segmented, TopBar, MasteryBar } from '../components/ui';
import { Inline } from '../components/RichText';
import { CardEditor, ExerciseEditor, QuestionEditor } from './Editors';
import { NodeMenu, addChildNode } from './Subjects';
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
  if (!node) return <div className="page"><Empty title="Kapitel nicht gefunden" action={<button className="btn" onClick={() => navigate('/subjects')}>Zur Übersicht</button>} /></div>;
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
    tts.load(buildLessonTrack(node));
    navigate(`/learn/${id}`);
  };
  const modes = [
    { key: 'learn', icon: BookOpen, color: '#4f8cff', t: progress?.completed ? 'Wiederholen' : progress ? 'Weiterlesen' : 'Lernen', d: hasLesson ? `${own.readBlocks}/${own.blocks} Abschnitte` : 'Noch kein Inhalt', go: () => (hasLesson ? navigate(`/learn/${id}`) : navigate(`/edit/${id}`)), disabled: false },
    { key: 'listen', icon: Headphones, color: '#22c5e0', t: 'Vorlesen', d: 'Ideal für unterwegs', go: listen, disabled: !hasLesson },
    { key: 'quiz', icon: Zap, color: '#2fd38c', t: 'Quiz', d: `${st.mastered}/${st.questions} sicher`, go: () => navigate(`/quiz/${id}`), disabled: !st.questions },
    { key: 'cards', icon: Brain, color: '#8b6cff', t: 'Karteikarten', d: `${st.dueCards} fällig · ${st.newCards} neu`, go: () => navigate(`/cards/${id}`), disabled: !st.cards },
    { key: 'practice', icon: PencilRuler, color: '#ff8a3d', t: 'Üben', d: `${st.exercises} Aufgaben mit Rechenweg`, go: () => navigate(`/practice/${id}`), disabled: !st.exercises },
    { key: 'exam', icon: GraduationCap, color: '#ffb547', t: 'Prüfung', d: 'Mit Zeitlimit & Punkten', go: () => navigate(`/exam?scope=${id}`), disabled: st.questions < 3 },
    { key: 'ai', icon: MessageCircle, color: '#ff5c8a', t: 'Assistent', d: 'Erklären, Beispiele, Fragen', go: () => navigate(`/assistant?node=${id}`), disabled: false },
  ];
  return (
    <>
      <TopBar
        title={node.title}
        sub={path.slice(0, -1).map((p) => p.title).join(' › ') || subject?.name}
        backTo={parent ? `/topic/${parent.id}` : `/subject/${node.subjectId}`}
        right={
          <>
            <button className={`iconbtn ${node.favorite ? 'on' : ''}`} aria-label="Favorit" onClick={() => upsert('nodes', { ...node, favorite: !node.favorite })}>
              <Heart size={20} fill={node.favorite ? '#ff5c8a' : 'none'} color={node.favorite ? '#ff5c8a' : 'currentColor'} />
            </button>
            <button className="iconbtn" aria-label="Schwierig markieren" title="Als schwierig markieren" onClick={() => upsert('nodes', { ...node, difficult: !node.difficult })}>
              <AlertTriangle size={20} color={node.difficult ? '#ffb547' : 'currentColor'} />
            </button>
            <button className="iconbtn" aria-label="Aktionen" onClick={() => setMenu(true)}><MoreHorizontal size={20} /></button>
          </>
        }
      />
      <div className="page stack-lg">
        <div className="card glow" style={{ ['--glow' as any]: (subject?.color ?? '#8b6cff') + '44' }}>
          <div className="row">
            <Ring value={st.progress} size={74} stroke={8}>
              <span style={{ fontSize: 17 }}>{Math.round(st.progress * 100)}%</span>
            </Ring>
            <div className="grow">
              <div className="tiny muted bold" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>{subject?.name}</div>
              <h2 style={{ margin: '2px 0 6px' }}>{node.title}</h2>
              <div className="row wrap tiny muted" style={{ gap: 10 }}>
                <span>{st.mastered}/{st.questions} Fragen sicher</span>
                <span>{st.learnedCards}/{st.cards} Karten</span>
                {st.accuracy !== null && <span>{Math.round(st.accuracy * 100)} % Trefferquote</span>}
              </div>
            </div>
          </div>
          {st.questions > 0 && (
            <div style={{ marginTop: 14 }}>
              <MasteryBar mastered={st.mastered} once={st.once} wrong={st.wrong} total={st.questions} legend />
            </div>
          )}
          {node.blocks.find((b) => b.type === 'text') && (
            <p className="small muted" style={{ marginTop: 12 }}>
              {truncate(plain((node.blocks.find((b) => b.type === 'text') as any).text), 180)}
            </p>
          )}
        </div>

        <div className="grid three">
          {modes.map((m) => (
            <button key={m.key} className="mode-tile" style={{ ['--c' as any]: m.color }} disabled={m.disabled} onClick={m.go}>
              <m.icon size={24} color={m.color} />
              <div className="t">{m.t}</div>
              <div className="d">{m.d}</div>
            </button>
          ))}
        </div>

        <div>
          <div className="section-head">
            <h2>Unterkapitel</h2>
            <button className="btn sm" onClick={() => addChildNode(node.subjectId, id)}><Plus size={16} /> Kapitel</button>
          </div>
          {kids.length ? (
            <div className="card flat" style={{ padding: 6 }}>
              <div className="list">
                {kids.map((k) => {
                  const ks = nodeStats(k.id);
                  return (
                    <div key={k.id} className="list-item" onClick={() => navigate(`/topic/${k.id}`)}>
                      <IconTile icon={state.progress[k.id]?.completed ? 'check' : 'book'} color={state.progress[k.id]?.completed ? '#2fd38c' : subject?.color ?? '#8b6cff'} size="sm" />
                      <div className="grow">
                        <div className="bold small ellipsis">{k.title}</div>
                        <ProgressBar value={ks.progress} />
                      </div>
                      <span className="tiny muted">{Math.round(ks.progress * 100)} %</span>
                      <ChevronRight size={16} className="muted" />
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="small muted">Keine Unterkapitel. Du kannst dieses Kapitel beliebig weiter unterteilen.</p>
          )}
        </div>

        <div>
          <div className="section-head" style={{ alignItems: 'center' }}>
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
                  {!questions.length && <Empty icon="target" title="Noch keine Fragen" text="Lege Fragen an oder lass sie vom Assistenten aus deinem Material erzeugen." />}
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
                      <IconTile icon={m.kind === 'image' ? 'palette' : m.kind === 'pdf' ? 'book' : 'pencil'} color="#4f8cff" size="sm" />
                      <div className="grow">
                        <div className="small bold ellipsis">{m.title}</div>
                        <div className="tiny muted">{m.kind.toUpperCase()} · {m.text.length.toLocaleString('de-DE')} Zeichen</div>
                      </div>
                    </div>
                  ))}
                  {!materials.length && <Empty icon="book" title="Kein Material" text="Lade Mitschriften, Arbeitsblätter (PDF) oder Fotos hoch. Der Assistent kann sich darauf beziehen." />}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <NodeMenu node={node} open={menu} onClose={() => setMenu(false)} />
      <QuestionEditor open={qEdit.open} question={qEdit.q} nodeId={id} onClose={() => setQEdit({ open: false })} />
      <CardEditor open={cEdit.open} card={cEdit.c} nodeId={id} onClose={() => setCEdit({ open: false })} />
      <ExerciseEditor open={eEdit.open} exercise={eEdit.e} nodeId={id} onClose={() => setEEdit({ open: false })} />
      <MaterialUpload open={upload} onClose={() => setUpload(false)} subjectId={node.subjectId} nodeId={id} />
    </>
  );
}
