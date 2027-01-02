// Prüfungssimulation: Fragen aus mehreren Themen, Zeitlimit, Punkte nach Schwierigkeit, ausführliche Auswertung.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Clock, Flag, GraduationCap, RotateCcw, X, XCircle } from 'lucide-react';
import { merkeOffen, scopeNodeIds, state, uid, upsert, useStore, updateProfile, vergissOffen, bus } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { correctAnswerText, gradeQuestion } from '../lib/answerCheck';
import { record, startStudyTimer } from '../lib/activity';
import { holePruefung, type Pruefung } from '../lib/offen';
import { sound } from '../lib/sound';
import { tts } from '../lib/tts';
import { jeWortEine, wort } from '../lib/wort';
import type { ExamResult, ID, Question } from '../lib/types';
import { QuestionView, isAnswered } from '../components/QuestionView';
import { RichText } from '../components/RichText';
import { Empty, IconTile, Ring, Segmented, Sheet, TopBar, relTime } from '../components/ui';
import { updateQuestionStat } from './Quiz';

const ANZAHLEN = [10, 15, 20, 30];

/** Noch einmal so eine Prüfung: gleicher Stoff, gleiche Länge, gleiche Zeit. */
const wieBei = (r: ExamResult) => ({ scopes: r.scopeIds, anzahl: ANZAHLEN.find((n) => n >= r.questionIds.length) ?? 30, minuten: r.timeLimitMin });

export function pickExam(scopeIds: string[], count: number, avoid: Set<string>): Question[] {
  const nodeIds = new Set(scopeIds.flatMap((s) => scopeNodeIds(s)));
  const pool = Object.values(state.questions).filter((q) => nodeIds.has(q.nodeId));
  const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  // möglichst andere Fragen als bei der letzten Prüfung; Schwierigkeitsmix
  const fresh = shuffle(pool.filter((q) => !avoid.has(q.id)));
  const used = shuffle(pool.filter((q) => avoid.has(q.id)));
  const target = { 1: Math.round(count * 0.4), 2: Math.round(count * 0.4), 3: count - Math.round(count * 0.4) * 2 };
  const out: Question[] = [];
  const schon = new Set<string>();
  const nimm = (liste: Question[], bis: number) => {
    for (const q of liste) {
      if (out.length >= bis) return;
      if (schon.has(wort(q))) continue;
      schon.add(wort(q));
      out.push(q);
    }
  };
  for (const d of [1, 2, 3] as const) nimm(fresh.filter((q) => q.difficulty === d), out.length + target[d]);
  nimm([...fresh, ...used], count);
  return shuffle(out);
}

export function ExamPage() {
  const app = useStore();
  const route = useRoute();
  const initialScope = route.query.get('scope');
  // Die Auswertung steht in der Adresse. So ist sie noch offen, wenn man aus einem Kapitel zurückkommt
  const review = app.exams[route.query.get('ergebnis') ?? ''];
  // Eine angefangene Prüfung geht sofort weiter, auch nach einem Neustart der App
  const [run, setRun] = useState<Pruefung | undefined>(() => (review ? undefined : holePruefung(initialScope)));
  const [vorlage] = useState(run ?? (review && wieBei(review)));
  const [scopes, setScopes] = useState<string[]>(vorlage?.scopes ?? (initialScope ? [initialScope] : Object.keys(app.subjects).filter((s) => scopeNodeIds(s).length).slice(0, 1)));
  const [count, setCount] = useState(vorlage?.anzahl ?? 15);
  const [minutes, setMinutes] = useState(vorlage?.minuten ?? 20);

  const available = useMemo(() => {
    const ids = new Set(scopes.flatMap((s) => scopeNodeIds(s)));
    return jeWortEine(Object.values(app.questions).filter((q) => ids.has(q.nodeId))).length;
  }, [scopes, app.questions]);
  const history = Object.values(app.exams).sort((a, b) => b.ts - a.ts);
  const start = (wie = { scopes, anzahl: count, minuten: minutes }) => {
    const last = history.find((e) => e.scopeIds.join() === wie.scopes.join());
    setRun({ ...wie, von: initialScope, fragen: pickExam(wie.scopes, wie.anzahl, new Set(last?.questionIds)), platz: 0, antworten: {}, markiert: [], benutzt: 0 });
  };

  const ende = () => {
    vergissOffen('pruefung');
    setRun(undefined);
  };
  const zeige = (ergebnis?: ID) => {
    const z = new URLSearchParams({ ...(initialScope && { scope: initialScope }), ...(ergebnis && { ergebnis }) }).toString();
    navigate(z ? `/exam?${z}` : '/exam', { replace: true });
  };
  if (run) return <ExamRun p={run} onDone={(r) => { ende(); zeige(r.id); }} onAbort={ende} />;
  if (review) return <ExamReview key={review.id} result={review} onBack={() => { setRun(holePruefung(initialScope)); zeige(); }} onRetry={() => { zeige(); start(wieBei(review)); }} />;

  const toggle = (id: string) => setScopes(scopes.includes(id) ? scopes.filter((s) => s !== id) : [...scopes, id]);
  const subjects = Object.values(app.subjects).filter((s) => scopeNodeIds(s.id).length).sort((a, b) => a.order - b.order);
  return (
    <>
      <TopBar title="Prüfung" backTo="/review" />
      <div className="page narrow stack-lg">
        <div className="hero">
          <div className="row">
            <IconTile icon="graduation" color="#ffcc4d" size="lg" />
            <div>
              <h2>Wie in der echten Prüfung</h2>
              <p className="small" style={{ color: '#b9d2ff' }}>Zufällige Fragen, Zeitlimit, Punkte nach Schwierigkeit. Bestanden ab {app.profile.settings.examPassPercent} %.</p>
            </div>
          </div>
        </div>
        <div className="field">
          <label>Prüfungsstoff (mehrere möglich)</label>
          <div className="row wrap" style={{ gap: 6 }}>
            {subjects.map((s) => (
              <button key={s.id} className={`chip ${scopes.includes(s.id) ? 'on' : ''}`} onClick={() => toggle(s.id)}>{s.name}</button>
            ))}
          </div>
          {subjects.map((s) => {
            const tops = Object.values(app.nodes).filter((n) => n.subjectId === s.id && !n.parentId && !n.archived).sort((a, b) => a.order - b.order);
            if (scopes.includes(s.id) || !tops.length) return null;
            return (
              <div key={s.id} className="row wrap" style={{ gap: 6 }}>
                <span className="tiny muted" style={{ minWidth: 90 }}>{s.name}:</span>
                {tops.map((n) => (
                  <button key={n.id} className={`chip tiny ${scopes.includes(n.id) ? 'on' : ''}`} onClick={() => toggle(n.id)}>{n.title}</button>
                ))}
              </div>
            );
          })}
          {initialScope && app.nodes[initialScope] && !scopes.includes(initialScope) ? null : initialScope && app.nodes[initialScope] && (
            <span className="chip on" style={{ alignSelf: 'flex-start' }}>Kapitel: {app.nodes[initialScope].title}</span>
          )}
          <span className="hint">{available} Fragen verfügbar</span>
        </div>
        <div className="field">
          <label>Anzahl Fragen</label>
          <Segmented value={count} onChange={setCount} options={ANZAHLEN.map((v) => ({ value: v, label: String(v) }))} />
        </div>
        <div className="field">
          <label>Zeitlimit</label>
          <Segmented value={minutes} onChange={setMinutes} options={[{ value: 0, label: 'ohne' }, { value: 10, label: '10 Min.' }, { value: 20, label: '20 Min.' }, { value: 30, label: '30 Min.' }, { value: 45, label: '45 Min.' }]} />
        </div>
        <button className="btn primary big block" disabled={available < 3 || !scopes.length} onClick={() => start()}>
          <GraduationCap size={20} /> Prüfung starten ({Math.min(count, available)} Fragen)
        </button>
        {history.length > 0 && (
          <div>
            <div className="section-head"><h2>Bisherige Prüfungen</h2></div>
            <div className="card flat" style={{ padding: 6 }}>
              <div className="list">
                {history.slice(0, 10).map((e) => (
                  <div key={e.id} className="list-item" onClick={() => zeige(e.id)}>
                    {e.passed ? <CheckCircle2 size={20} color="var(--success)" /> : <XCircle size={20} color="var(--error)" />}
                    <div className="grow">
                      <div className="small bold ellipsis">{e.title}</div>
                      <div className="tiny muted">{relTime(e.ts)} · {e.points}/{e.maxPoints} Punkte · {Math.round(e.durationSec / 60)} Min.</div>
                    </div>
                    <span className={`chip ${e.passed ? 'success' : 'error'}`}>{e.percent} %</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ExamRun({ p, onDone, onAbort }: { p: Pruefung; onDone: (r: ExamResult) => void; onAbort: () => void }) {
  const { fragen: questions, minuten: minutes, scopes } = p;
  const [i, setI] = useState(p.platz);
  const [answers, setAnswers] = useState<Record<string, any>>(p.antworten);
  const [flags, setFlags] = useState<Set<string>>(new Set(p.markiert));
  const [, tick] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [quit, setQuit] = useState(false);
  // Die Uhr läuft nur, solange die App zu sehen ist. Wird sie unterbrochen, bleibt die restliche Zeit stehen.
  const uhr = useRef({ bisher: p.benutzt, seit: Date.now() });
  const benutzt = () => uhr.current.bisher + (document.hidden ? 0 : Date.now() - uhr.current.seit);
  const limit = minutes * 60_000;
  const left = limit ? Math.max(0, limit - benutzt()) : 0;

  useEffect(() => {
    updateProfile({ lastPosition: { route: '/exam', label: 'Prüfungssimulation', sub: 'Prüfung', ts: Date.now() } });
    const t = setInterval(() => tick((n) => n + 1), 1000);
    const stop = startStudyTimer();
    const anhalten = () => {
      uhr.current.bisher += Date.now() - uhr.current.seit;
      if (state.pruefung) merkeOffen('pruefung', { ...state.pruefung, benutzt: uhr.current.bisher });
    };
    const onVis = () => {
      if (document.hidden) anhalten();
      uhr.current.seit = Date.now();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (!document.hidden) anhalten();
      clearInterval(t);
      stop();
    };
  }, []);

  useEffect(() => {
    merkeOffen('pruefung', { ...p, fragen: questions.map((x) => x.id), platz: i, antworten: answers, markiert: [...flags], benutzt: benutzt() });
  }, [i, answers, flags]);

  const submit = () => {
    const results: Record<string, boolean> = {};
    let points = 0;
    let max = 0;
    for (const q of questions) {
      const ok = isAnswered(q, answers[q.id]) && gradeQuestion(q, answers[q.id]).ok;
      results[q.id] = ok;
      max += q.difficulty;
      if (ok) points += q.difficulty;
      updateQuestionStat(q, ok);
    }
    const percent = Math.round((points / Math.max(1, max)) * 100);
    const passed = percent >= state.profile.settings.examPassPercent;
    const title = scopes.map((s) => state.subjects[s]?.name ?? state.nodes[s]?.title).filter(Boolean).join(', ');
    const r: ExamResult = {
      id: uid(), ts: Date.now(), createdAt: Date.now(), updatedAt: Date.now(), title: `Prüfung: ${title}`, scopeIds: scopes, questionIds: questions.map((q) => q.id),
      answers, results, points, maxPoints: max, percent, passed, durationSec: Math.round(benutzt() / 1000), timeLimitMin: minutes,
    };
    upsert('exams', r);
    record('exam', { correct: passed, meta: { percent } });
    if (passed) {
      sound('complete');
      bus.emit({ type: 'confetti' });
    }
    onDone(r);
  };

  useEffect(() => {
    if (limit && left <= 0) submit();
  }, [left <= 0]);

  const q = questions[i];
  const answeredCount = questions.filter((x) => isAnswered(x, answers[x.id])).length;
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000);
  return (
    <>
      <div className="quiz-top">
        <button className="iconbtn" aria-label="Abbrechen" onClick={() => setQuit(true)}><X size={22} /></button>
        <div className="grow bold">Frage {i + 1}/{questions.length}</div>
        {limit > 0 && (
          <span className={`chip timer ${left < 60_000 ? 'low' : ''}`}><Clock size={14} /> {mm}:{String(ss).padStart(2, '0')}</span>
        )}
        <button className={`iconbtn ${flags.has(q.id) ? 'on' : ''}`} aria-label="Markieren" title="Zum Überprüfen markieren" onClick={() => { const f = new Set(flags); f.has(q.id) ? f.delete(q.id) : f.add(q.id); setFlags(f); }}>
          <Flag size={18} fill={flags.has(q.id) ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="page narrow focus" style={{ paddingTop: 6, paddingBottom: 200 }}>
        <QuestionView q={q} answer={answers[q.id]} onChange={(a) => setAnswers({ ...answers, [q.id]: a })} revealed={false} />
        <div className="card flat" style={{ marginTop: 24, padding: 12 }}>
          <div className="row between tiny muted" style={{ marginBottom: 8 }}>
            <span>{answeredCount} von {questions.length} beantwortet</span>
            <span>⚑ markiert: {flags.size}</span>
          </div>
          <div className="qnav">
            {questions.map((x, k) => (
              <button key={x.id} className={`${isAnswered(x, answers[x.id]) ? 'answered' : ''} ${k === i ? 'current' : ''} ${flags.has(x.id) ? 'flag' : ''}`} onClick={() => setI(k)}>{k + 1}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="quiz-footer">
        <div className="inner row">
          <button className="btn big" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Zurück"><ChevronLeft size={20} /></button>
          {i < questions.length - 1 ? (
            <button className="btn primary big grow" onClick={() => setI(i + 1)}>Weiter <ChevronRight size={20} /></button>
          ) : (
            <button className="btn primary big grow" onClick={() => setConfirm(true)}>Abgeben</button>
          )}
          {i < questions.length - 1 && <button className="btn big" onClick={() => setConfirm(true)}>Abgeben</button>}
        </div>
      </div>
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Prüfung abgeben?">
        <p className="muted" style={{ marginBottom: 16 }}>
          {answeredCount < questions.length ? `${questions.length - answeredCount} Fragen sind noch unbeantwortet und zählen als falsch.` : 'Alle Fragen sind beantwortet.'}
          {flags.size > 0 && ` ${flags.size} Fragen hast du zum Überprüfen markiert.`}
        </p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={() => setConfirm(false)}>Zurück zur Prüfung</button>
          <button className="btn primary" onClick={submit}>Jetzt abgeben</button>
        </div>
      </Sheet>
      <Sheet open={quit} onClose={() => setQuit(false)} title="Prüfung abbrechen?">
        <p className="muted" style={{ marginBottom: 16 }}>Die Prüfung wird nicht gewertet.</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={() => setQuit(false)}>Weiter prüfen</button>
          <button className="btn danger" onClick={onAbort}>Abbrechen</button>
        </div>
      </Sheet>
    </>
  );
}

function answerText(q: Question, a: any): string {
  if (a === undefined || a === null || (Array.isArray(a) && !a.length) || a === '') return '— keine Antwort —';
  if (q.type === 'input') return String(a);
  if (q.type === 'truefalse') return a === 1 ? 'Richtig' : 'Falsch';
  if (q.type === 'line') return 'Zeile ' + (a + 1) + ': ' + ((q.lines ?? [])[a]?.trim() ?? '');
  if (q.type === 'order') return (a as number[]).map((k, i) => i + 1 + '. ' + ((q.lines ?? [])[k]?.trim() ?? '')).join('\n');
  if (Array.isArray(a)) return a.map((k) => q.options?.[k]).join(' · ');
  return q.options?.[a] ?? '';
}

function ExamReview({ result: r, onBack, onRetry }: { result: ExamResult; onBack: () => void; onRetry: () => void }) {
  const { query } = useRoute();
  const [filter, setFilter] = useState<'wrong' | 'all'>(query.get('alle') ? 'all' : 'wrong');
  useEffect(() => {
    window.scrollTo(0, 0);
    const bei = query.get('bei');
    if (bei) setTimeout(() => document.getElementById(`frage-${bei}`)?.scrollIntoView({ block: 'center' }));
  }, []);
  /** Ins Kapitel wechseln. Zurück geht es wieder zu genau dieser Frage. */
  const insKapitel = (q: Question, ziel: string) => {
    tts.pause();
    const z = new URLSearchParams(query);
    z.set('bei', q.id);
    filter === 'all' ? z.set('alle', '1') : z.delete('alle');
    navigate(`/exam?${z}`, { replace: true });
    navigate(ziel);
  };
  const qs = r.questionIds.map((id) => state.questions[id]).filter(Boolean);
  const shown = filter === 'wrong' ? qs.filter((q) => !r.results[q.id]) : qs;
  return (
    <>
      <TopBar title="Auswertung" sub={r.title} onClose={onBack} />
      <div className="page narrow stack-lg">
        <div className="result-hero">
          <Ring value={r.percent / 100} size={130} stroke={12} color={r.passed ? '#2fd38c' : '#ff5c7a'}>
            <div>
              <div style={{ fontSize: 30 }}>{r.percent}%</div>
              <div className="tiny muted">{r.points}/{r.maxPoints} Punkte</div>
            </div>
          </Ring>
          <h1 style={{ marginTop: 14, color: r.passed ? 'var(--success)' : 'var(--error)' }}>{r.passed ? 'Bestanden!' : 'Nicht bestanden'}</h1>
          <p className="muted small">
            {Object.values(r.results).filter(Boolean).length} von {r.questionIds.length} Fragen richtig · {Math.floor(r.durationSec / 60)}:{String(r.durationSec % 60).padStart(2, '0')} Min.
            {r.timeLimitMin ? ` von ${r.timeLimitMin}` : ''}
          </p>
        </div>
        <div className="row between">
          <h2>Fragen im Detail</h2>
          <Segmented value={filter} onChange={setFilter} options={[{ value: 'wrong', label: 'Nur Fehler' }, { value: 'all', label: 'Alle' }]} />
        </div>
        {!shown.length && <Empty icon="trophy" title="Keine Fehler!" text="Alle Fragen richtig beantwortet." />}
        <div className="stack">
          {shown.map((q) => {
            const ok = r.results[q.id];
            return (
              <div key={q.id} id={`frage-${q.id}`} className="card flat" style={{ borderColor: ok ? 'rgba(47,211,140,0.35)' : 'rgba(255,92,122,0.35)' }}>
                <div className="row" style={{ alignItems: 'flex-start' }}>
                  {ok ? <CheckCircle2 size={20} color="var(--success)" style={{ flexShrink: 0 }} /> : <XCircle size={20} color="var(--error)" style={{ flexShrink: 0 }} />}
                  <div className="grow stack">
                    <div className="bold"><RichText text={q.prompt} /></div>
                    <div className="small"><span className="muted">Deine Antwort: </span><span style={{ color: ok ? 'var(--success)' : 'var(--error)' }}><RichText text={answerText(q, r.answers[q.id])} /></span></div>
                    {!ok && <div className="small"><span className="muted">Richtig: </span><span style={{ color: 'var(--success)' }}><RichText text={correctAnswerText(q)} /></span></div>}
                    {q.explanation && (
                      <div className="callout info small"><div><div className="callout-title">Erklärung</div><RichText text={q.explanation} /></div></div>
                    )}
                    {!ok && !!state.nodes[q.nodeId]?.blocks.length && (
                      <button className="btn sm nachlesen" onClick={() => insKapitel(q, `/learn/${q.nodeId}?${new URLSearchParams({ frage: q.id, ergebnis: r.id })}`)}>
                        <BookOpen size={16} /> Im Kapitel nachlesen
                      </button>
                    )}
                    <div className="row wrap" style={{ gap: 6 }}>
                      <span className="chip tiny">{q.difficulty} {q.difficulty === 1 ? 'Punkt' : 'Punkte'}</span>
                      <button className="chip tiny" onClick={() => insKapitel(q, `/topic/${q.nodeId}`)}>Kapitel: {state.nodes[q.nodeId]?.title}</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="col">
          <button className="btn primary big block" onClick={onRetry}><RotateCcw size={18} /> Neue Prüfung mit anderen Fragen</button>
          <button className="btn block" onClick={() => navigate(`/quiz/${r.scopeIds.join(',')}?mode=mistakes`)}>Fehler im Quiz üben</button>
          <button className="btn ghost block" onClick={onBack}>Zurück</button>
        </div>
      </div>
    </>
  );
}
