// Quizmodus im Stil einer Fahrschul-App: sofortiges Feedback, Erklärungen, Fehlerwiederholung, sichtbarer Lernstand.
import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, RotateCcw, Settings2, Volume2, X, XCircle, Zap } from 'lucide-react';
import { scopeLabel, scopeNodeIds, state, upsert, useStore, updateProfile } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { gradeQuestion, correctAnswerText } from '../lib/answerCheck';
import { record, startStudyTimer } from '../lib/activity';
import { nodeStats, allStats, schoolStats, subjectStats } from '../lib/progress';
import { sound, vibrate } from '../lib/sound';
import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';
import type { Question, QuestionStat } from '../lib/types';
import { QuestionView, isAnswered } from '../components/QuestionView';
import { RichText } from '../components/RichText';
import { Empty, MasteryBar, ProgressBar, Ring, Segmented, Sheet } from '../components/ui';

type Mode = 'mixed' | 'new' | 'mistakes' | 'all';
interface Config {
  mode: Mode;
  diff: number; // 0 = alle
  count: number;
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export function selectQuestions(scope: string, cfg: Config): Question[] {
  const ids = new Set(scopeNodeIds(scope));
  let pool = Object.values(state.questions).filter((q) => ids.has(q.nodeId) && (!cfg.diff || q.difficulty === cfg.diff));
  const st = (q: Question) => state.qstats[q.id];
  if (cfg.mode === 'new') pool = pool.filter((q) => !st(q));
  if (cfg.mode === 'mistakes') pool = pool.filter((q) => st(q) && !st(q).lastCorrect);
  if (cfg.mode === 'all') return pool.sort((a, b) => a.nodeId.localeCompare(b.nodeId) || a.createdAt - b.createdAt).slice(0, cfg.count || undefined);
  // gewichtete Zufallsauswahl: Fehler und Neues zuerst, Sicheres seltener
  const weight = (q: Question) => {
    const s = st(q);
    if (!s) return 3;
    if (!s.lastCorrect) return 5;
    return s.box >= 2 ? 0.6 : 2;
  };
  const chosen: Question[] = [];
  const rest = [...pool];
  while (chosen.length < (cfg.count || pool.length) && rest.length) {
    const total = rest.reduce((a, q) => a + weight(q), 0);
    let r = Math.random() * total;
    let k = 0;
    for (; k < rest.length - 1; k++) {
      r -= weight(rest[k]);
      if (r <= 0) break;
    }
    chosen.push(rest.splice(k, 1)[0]);
  }
  return chosen;
}

export function updateQuestionStat(q: Question, ok: boolean) {
  const prev = state.qstats[q.id];
  const s: Partial<QuestionStat> = {
    id: q.id,
    attempts: (prev?.attempts ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (ok ? 1 : 0),
    streak: ok ? (prev?.streak ?? 0) + 1 : 0,
    box: ok ? Math.min(5, (prev?.box ?? 0) + 1) : 0,
    last: Date.now(),
    lastCorrect: ok,
  };
  upsert('qstats', s);
}

export function QuizPage({ scope }: { scope: string }) {
  useStore();
  const route = useRoute();
  const preset = route.query.get('mode') as Mode | null;
  const [cfg, setCfg] = useState<Config>({ mode: preset ?? 'mixed', diff: 0, count: 10 });
  const [started, setStarted] = useState(!!preset);
  const [runKey, setRunKey] = useState(0);
  const label = scopeLabel(scope);
  const poolSize = useMemo(() => {
    const ids = new Set(scopeNodeIds(scope));
    return Object.values(state.questions).filter((q) => ids.has(q.nodeId)).length;
  }, [scope]);

  if (!started) {
    const ids = new Set(scopeNodeIds(scope));
    const all = Object.values(state.questions).filter((q) => ids.has(q.nodeId));
    const newCount = all.filter((q) => !state.qstats[q.id]).length;
    const wrong = all.filter((q) => state.qstats[q.id] && !state.qstats[q.id].lastCorrect).length;
    const mastered = all.filter((q) => (state.qstats[q.id]?.box ?? 0) >= 2).length;
    return (
      <div className="page narrow focus stack-lg" style={{ paddingTop: 'calc(20px + var(--safe-t))' }}>
        <div className="row">
          <button className="iconbtn" aria-label="Schließen" onClick={() => history.length > 1 ? history.back() : navigate('/')}><X size={22} /></button>
          <h1 className="grow">Quiz</h1>
        </div>
        <div className="card">
          <div className="row">
            <Ring value={all.length ? mastered / all.length : 0} size={70} stroke={8}><span>{all.length ? Math.round((mastered / all.length) * 100) : 0}%</span></Ring>
            <div className="grow">
              <h2>{label}</h2>
              <div className="small muted">{all.length} Fragen · {mastered} sicher · {newCount} neu · {wrong} falsch</div>
            </div>
          </div>
        </div>
        <div className="field">
          <label>Fragen auswählen</label>
          <Segmented value={cfg.mode} onChange={(mode) => setCfg({ ...cfg, mode })} options={[
            { value: 'mixed', label: 'Gemischt' }, { value: 'new', label: `Neue (${newCount})` }, { value: 'mistakes', label: `Fehler (${wrong})` }, { value: 'all', label: 'Alle der Reihe nach' },
          ]} />
        </div>
        <div className="field">
          <label>Schwierigkeit</label>
          <Segmented value={cfg.diff} onChange={(diff) => setCfg({ ...cfg, diff })} options={[{ value: 0, label: 'Alle' }, { value: 1, label: 'Leicht' }, { value: 2, label: 'Mittel' }, { value: 3, label: 'Schwer' }]} />
        </div>
        <div className="field">
          <label>Anzahl</label>
          <Segmented value={cfg.count} onChange={(count) => setCfg({ ...cfg, count })} options={[{ value: 5, label: '5' }, { value: 10, label: '10' }, { value: 20, label: '20' }, { value: 0, label: 'Alle' }]} />
        </div>
        <button className="btn primary big block" disabled={!poolSize} onClick={() => setStarted(true)}>
          <Zap size={20} /> Quiz starten
        </button>
      </div>
    );
  }
  return <QuizRun key={runKey} scope={scope} cfg={cfg} label={label} onRestart={(c) => { if (c) setCfg(c); setRunKey((k) => k + 1); }} onSettings={() => setStarted(false)} />;
}

function QuizRun({ scope, cfg, label, onRestart, onSettings }: { scope: string; cfg: Config; label: string; onRestart: (c?: Config) => void; onSettings: () => void }) {
  const [queue, setQueue] = useState<Question[]>(() => selectQuestions(scope, cfg));
  const [orders] = useState(() => new Map<string, number[]>());
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<any>(undefined);
  const [revealed, setRevealed] = useState(false);
  const [verdict, setVerdict] = useState<{ ok: boolean; note?: string } | null>(null);
  const [results, setResults] = useState<{ q: Question; ok: boolean; given: any; retry: boolean }[]>([]);
  const [nowMastered, setNowMastered] = useState(0);
  const [requeued] = useState(() => new Set<string>());
  const [quit, setQuit] = useState(false);
  const done = i >= queue.length;
  const q = queue[i];

  useEffect(() => {
    updateProfile({ lastPosition: { route: `/quiz/${scope}`, label: `Quiz: ${label}`, sub: 'Quizmodus', nodeId: scope.includes(',') ? undefined : state.nodes[scope] ? scope : undefined, ts: Date.now() } });
    return startStudyTimer(state.nodes[scope] ? scope : undefined);
  }, []);

  const order = useMemo(() => {
    if (!q || (q.type !== 'single' && q.type !== 'multi')) return undefined;
    if (!orders.has(q.id)) orders.set(q.id, shuffle((q.options ?? []).map((_, k) => k)));
    return orders.get(q.id);
  }, [q?.id]);

  const check = () => {
    if (!q || revealed || !isAnswered(q, answer)) return;
    const res = gradeQuestion(q, answer);
    setVerdict(res);
    setRevealed(true);
    const retry = requeued.has(q.id);
    const wasMastered = (state.qstats[q.id]?.box ?? 0) >= 2;
    updateQuestionStat(q, res.ok);
    if (!wasMastered && (state.qstats[q.id]?.box ?? 0) >= 2) setNowMastered((n) => n + 1);
    sound(res.ok ? 'correct' : 'wrong');
    if (!res.ok) vibrate([60, 40, 60]);
    record('answer', { nodeId: q.nodeId, correct: res.ok, meta: { qid: q.id } });
    setResults((r) => [...r, { q, ok: res.ok, given: answer, retry }]);
    // Falsche Antworten kommen am Ende noch einmal dran (einmalig)
    if (!res.ok && !retry) {
      requeued.add(q.id);
      setQueue((qq) => [...qq, q]);
    }
  };

  const next = () => {
    setI((v) => v + 1);
    setAnswer(undefined);
    setRevealed(false);
    setVerdict(null);
    tts.pause();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || done) return;
      if ((e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      e.preventDefault();
      revealed ? next() : check();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Abschluss
  const firstTry = results.filter((r) => !r.retry);
  const correctFirst = firstTry.filter((r) => r.ok).length;
  const percent = firstTry.length ? Math.round((correctFirst / firstTry.length) * 100) : 0;
  useEffect(() => {
    if (!done || !firstTry.length) return;
    record('bonus', { meta: { kind: 'quiz', percent, count: firstTry.length } });
    if (percent >= 80) sound('complete');
  }, [done]);

  if (!queue.length)
    return (
      <div className="page narrow focus">
        <Empty icon="target" title="Keine passenden Fragen" text={cfg.mode === 'mistakes' ? 'Die Fehlerkiste ist leer – super!' : 'Für diese Auswahl gibt es keine Fragen.'} action={<button className="btn primary" onClick={onSettings}>Auswahl ändern</button>} />
      </div>
    );

  if (done) {
    const wrong = firstTry.filter((r) => !r.ok);
    return (
      <div className="page narrow focus stack-lg">
        <div className="result-hero">
          <div className="big-emoji">{percent >= 90 ? '🏆' : percent >= 70 ? '🎉' : percent >= 50 ? '💪' : '📚'}</div>
          <h1 style={{ marginTop: 10 }}>{percent >= 90 ? 'Hervorragend!' : percent >= 70 ? 'Gut gemacht!' : percent >= 50 ? 'Auf dem Weg!' : 'Dranbleiben!'}</h1>
          <p className="muted">{label}</p>
        </div>
        <div className="stat-tiles">
          <div className="stat-tile" style={{ borderColor: 'rgba(47,211,140,0.5)' }}><div className="v" style={{ color: 'var(--success)' }}>{correctFirst}</div><div className="l">richtig</div></div>
          <div className="stat-tile" style={{ borderColor: 'rgba(255,92,122,0.5)' }}><div className="v" style={{ color: 'var(--error)' }}>{firstTry.length - correctFirst}</div><div className="l">falsch</div></div>
          <div className="stat-tile" style={{ borderColor: 'rgba(77,141,255,0.5)' }}><div className="v">{nowMastered}</div><div className="l">neu sicher</div></div>
        </div>
        <ScopeMastery scope={scope} />
        {wrong.length > 0 && (
          <div>
            <div className="section-head"><h2>Das solltest du dir noch einmal ansehen</h2></div>
            <div className="stack">
              {wrong.map((r, k) => (
                <div key={k} className="card flat">
                  <div className="row" style={{ alignItems: 'flex-start' }}>
                    <XCircle size={18} color="var(--error)" style={{ flexShrink: 0, marginTop: 3 }} />
                    <div className="grow">
                      <div className="bold small"><RichText text={r.q.prompt} /></div>
                      <div className="small" style={{ color: 'var(--success)', marginTop: 6 }}>Richtig: <RichText text={correctAnswerText(r.q)} /></div>
                      {r.q.explanation && <div className="small muted" style={{ marginTop: 6 }}><RichText text={r.q.explanation} /></div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="col">
          {wrong.length > 0 && <button className="btn primary big block" onClick={() => onRestart({ ...cfg, mode: 'mistakes' })}><RotateCcw size={18} /> Fehler wiederholen</button>}
          <button className={`btn big block ${wrong.length ? '' : 'primary'}`} onClick={() => onRestart()}><Zap size={18} /> Neue Runde</button>
          <button className="btn ghost block" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}>Fertig</button>
        </div>
      </div>
    );
  }

  const progress = i / queue.length;
  const isRetry = queue.slice(0, i).some((x) => x.id === q.id);
  return (
    <>
      <div className="quiz-top">
        <button className="iconbtn" aria-label="Quiz beenden" onClick={() => setQuit(true)}><X size={22} /></button>
        <ProgressBar value={progress} thick className="success" />
        <span className="chip success tiny"><Check size={12} /> {results.filter((r) => r.ok).length}</span>
        <span className="chip error tiny"><X size={12} /> {results.filter((r) => !r.ok).length}</span>
        <button className="iconbtn sm" aria-label="Einstellungen" onClick={onSettings}><Settings2 size={18} /></button>
      </div>
      <div className="page narrow focus" style={{ paddingTop: 6, paddingBottom: 260 }}>
        {isRetry && <div className="chip warning" style={{ marginBottom: 10 }}><RotateCcw size={13} /> Wiederholung einer falschen Antwort</div>}
        <div className="tiny muted bold" style={{ marginBottom: 4 }}>Frage {i + 1} von {queue.length} · {state.nodes[q.nodeId]?.title}</div>
        <QuestionView q={q} answer={answer} onChange={setAnswer} revealed={revealed} order={order} onSubmit={check} verdict={verdict?.ok ?? null} />
      </div>
      <div className={`quiz-footer ${revealed ? `feedback ${verdict?.ok ? 'ok' : 'bad'}` : ''}`}>
        <div className="inner">
          {revealed && verdict && (
            <>
              <div className="fb-title">
                {verdict.ok ? <CheckCircle2 size={26} /> : <XCircle size={26} />}
                {verdict.ok ? ['Richtig!', 'Super!', 'Genau!', 'Klasse!', 'Stark!'][i % 5] : 'Leider falsch'}
                <button className="iconbtn sm" style={{ marginLeft: 'auto' }} aria-label="Erklärung vorlesen" onClick={() => tts.speakOnce(toSpeech(`${verdict.ok ? '' : 'Richtig wäre: ' + correctAnswerText(q) + '. '}${q.explanation}`))}>
                  <Volume2 size={16} />
                </button>
              </div>
              <div className="fb-text">
                {verdict.note && <div style={{ marginBottom: 6 }}>{verdict.note}</div>}
                {!verdict.ok && (
                  <div style={{ marginBottom: 6, color: 'var(--text)' }}>
                    <b>Richtige Antwort:</b> <RichText text={correctAnswerText(q)} />
                  </div>
                )}
                {q.explanation && <RichText text={q.explanation} />}
              </div>
            </>
          )}
          {revealed ? (
            <button className={`btn big block ${verdict?.ok ? 'success' : 'danger'}`} style={!verdict?.ok ? { background: 'var(--error)', color: '#fff' } : undefined} onClick={next}>
              Weiter
            </button>
          ) : (
            <button className="btn primary big block" disabled={!isAnswered(q, answer)} onClick={check}>
              Prüfen
            </button>
          )}
        </div>
      </div>
      <Sheet open={quit} onClose={() => setQuit(false)} title="Quiz beenden?">
        <p className="muted" style={{ marginBottom: 16 }}>Dein Fortschritt bei den beantworteten Fragen ist gespeichert.</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={() => setQuit(false)}>Weiterlernen</button>
          <button className="btn danger" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}>Beenden</button>
        </div>
      </Sheet>
    </>
  );
}

/** Lernstand des gewählten Bereichs nach der Runde – wie die Fortschrittsanzeige einer Fahrschul-App. */
function ScopeMastery({ scope }: { scope: string }) {
  const ids = scope === 'all' ? null : scope.split(',');
  const one = ids && ids.length === 1 ? ids[0] : null;
  const st = !ids ? allStats() : one === 'schule' ? schoolStats() : one && state.nodes[one] ? nodeStats(one) : one && state.subjects[one] ? subjectStats(one) : null;
  const s = st ?? allStats();
  if (!s.questions) return null;
  return (
    <div className="card">
      <div className="row between" style={{ marginBottom: 10 }}>
        <span className="bold">Dein Lernstand</span>
        <span className="bold">{Math.round((s.mastered / s.questions) * 100)} % sicher</span>
      </div>
      <MasteryBar mastered={s.mastered} once={s.once} wrong={s.wrong} total={s.questions} legend thick />
    </div>
  );
}
