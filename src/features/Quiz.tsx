// Quizmodus im Stil einer Fahrschul-App: sofortiges Feedback, Erklärungen, Fehlerwiederholung, sichtbarer Lernstand.
import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, CheckCircle2, Lightbulb, RotateCcw, Settings2, Volume2, X, XCircle, Zap } from 'lucide-react';
import { lessonOrder, merkeOffen, nachPlatz, scopeLabel, scopeNodeIds, state, uid, upsert, useStore, updateProfile, vergissOffen } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { gradeQuestion, correctAnswerText, type CheckResult } from '../lib/answerCheck';
import { record, startStudyTimer } from '../lib/activity';
import { holeRunde, type Runde } from '../lib/offen';
import { scopeStats } from '../lib/progress';
import { sound, vibrate } from '../lib/sound';
import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';
import { jeWortEine, wort, zweiteNachHinten } from '../lib/wort';
import type { Question, QuestionStat, QuizConfig as Config, QuizMode as Mode } from '../lib/types';
import { QuestionView, isAnswered } from '../components/QuestionView';
import { RichText } from '../components/RichText';
import { Empty, MasteryBar, ProgressBar, Ring, Segmented, Sheet } from '../components/ui';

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
  if (cfg.mode === 'all') {
    // Reihenfolge wie in der App: Fächer, Themen, Kapitel
    const faecher = Object.values(state.subjects).sort((a, b) => a.order - b.order);
    const platz = new Map(faecher.flatMap((s) => lessonOrder(s.id)).map((n, i) => [n.id, i]));
    pool.sort((a, b) => (platz.get(a.nodeId) ?? 0) - (platz.get(b.nodeId) ?? 0) || nachPlatz(a, b));
    if (cfg.count) return jeWortEine(pool).slice(0, cfg.count);
    return [...new Set(pool.map((q) => q.nodeId))].flatMap((kapitel) => zweiteNachHinten(pool.filter((q) => q.nodeId === kapitel)));
  }
  // gewichtete Zufallsauswahl: Fehler und Neues zuerst, Sicheres seltener
  const weight = (q: Question) => {
    const s = st(q);
    if (!s) return 3;
    if (!s.lastCorrect) return 5;
    return s.box >= 2 ? 0.6 : 2;
  };
  const chosen: Question[] = [];
  let rest = [...pool];
  while (chosen.length < (cfg.count || pool.length) && rest.length) {
    const total = rest.reduce((a, q) => a + weight(q), 0);
    let r = Math.random() * total;
    let k = 0;
    for (; k < rest.length - 1; k++) {
      r -= weight(rest[k]);
      if (r <= 0) break;
    }
    const [q] = rest.splice(k, 1);
    chosen.push(q);
    // Jedes Wort nur einmal pro Runde, außer es sollen alle Fragen drankommen
    if (cfg.count) rest = rest.filter((x) => wort(x) !== wort(q));
  }
  return cfg.count ? chosen : zweiteNachHinten(chosen);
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
  // Steht die angefangene Runde in der Adresse, geht es dort weiter: nach einem Neustart und wenn man aus dem Kapitel zurückkommt
  const nr = route.query.get('runde');
  const offen = nr && state.runde?.nr === nr ? holeRunde() : undefined;
  const [cfg, setCfg] = useState<Config>(offen?.cfg ?? { mode: preset ?? 'mixed', diff: 0, count: 10 });
  const [started, setStarted] = useState(!!offen || !!preset);
  const [runKey, setRunKey] = useState(0);
  const neueRunde = (c = cfg) => {
    vergissOffen('runde');
    setCfg(c);
    setRunKey((k) => k + 1);
    setStarted(true);
  };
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
          <button className="iconbtn" aria-label="Schließen" onClick={() => offen ? setStarted(true) : history.length > 1 ? history.back() : navigate('/')}><X size={22} /></button>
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
        <button className="btn primary big block" disabled={!poolSize} onClick={() => neueRunde()}>
          <Zap size={20} /> Quiz starten
        </button>
      </div>
    );
  }
  return <QuizRun key={runKey} scope={scope} cfg={cfg} label={label} offen={offen} onRestart={neueRunde} onSettings={() => setStarted(false)} />;
}

function QuizRun({ scope, cfg, label, offen, onRestart, onSettings }: { scope: string; cfg: Config; label: string; offen?: Runde; onRestart: (c?: Config) => void; onSettings: () => void }) {
  const route = useRoute();
  const [nr] = useState(() => offen?.nr ?? uid());
  const [queue, setQueue] = useState<Question[]>(() => offen?.fragen ?? selectQuestions(scope, cfg));
  const [orders] = useState(() => new Map<string, number[]>(Object.entries(offen?.reihenfolge ?? {})));
  const [i, setI] = useState(offen?.platz ?? 0);
  const [answer, setAnswer] = useState<any>(offen?.antwort);
  const [revealed, setRevealed] = useState(!!offen?.urteil);
  const [verdict, setVerdict] = useState<{ ok: boolean; note?: string } | null>(offen?.urteil ?? null);
  const [results, setResults] = useState<{ q: Question; ok: boolean; given: any; retry: boolean }[]>(() => offen?.ergebnisse.map(({ frage, ...r }) => ({ ...r, q: state.questions[frage] })) ?? []);
  const [nowMastered, setNowMastered] = useState(offen?.neuSicher ?? 0);
  // Was schon ein zweites Mal in der Reihe steht, war einmal falsch
  const [requeued] = useState(() => new Set(queue.filter((x, k) => queue.indexOf(x) !== k).map((x) => x.id)));
  const [quit, setQuit] = useState(false);
  const done = i >= queue.length;
  const q = queue[i];

  useEffect(() => {
    updateProfile({ lastPosition: { route: `/quiz/${scope}`, label: `Quiz: ${label}`, sub: 'Quizmodus', nodeId: scope.includes(',') ? undefined : state.nodes[scope] ? scope : undefined, ts: Date.now() } });
    if (queue.length && route.query.get('runde') !== nr) {
      const q = new URLSearchParams(route.query);
      q.set('runde', nr);
      navigate(`${route.path}?${q}`, { replace: true });
    }
    return startStudyTimer(state.nodes[scope] ? scope : undefined);
  }, []);

  // Jeden Schritt merken: Beendet das Handy die App, geht es beim nächsten Öffnen genau hier weiter
  useEffect(() => {
    if (!queue.length) return;
    if (done) return vergissOffen('runde');
    merkeOffen('runde', {
      nr, scope, cfg, platz: i, antwort: answer, urteil: verdict ?? undefined, neuSicher: nowMastered,
      fragen: queue.map((x) => x.id),
      reihenfolge: Object.fromEntries(orders),
      ergebnisse: results.map(({ q: x, ...r }) => ({ ...r, frage: x.id })),
    });
  }, [queue, i, answer, verdict]);

  const order = useMemo(() => {
    if (!q || (q.type !== 'single' && q.type !== 'multi')) return undefined;
    if (orders.get(q.id)?.length !== q.options?.length) orders.set(q.id, shuffle((q.options ?? []).map((_, k) => k)));
    return orders.get(q.id);
  }, [q?.id]);

  const check = () => {
    if (q && !revealed && isAnswered(q, answer)) werte(gradeQuestion(q, answer), answer);
  };

  /** Lösung zeigen und das Ergebnis merken. Ohne Antwort („Weiß ich nicht“) zählt die Frage als falsch, aber ohne Fehlerton. */
  const werte = (res: CheckResult, gegeben?: any) => {
    setAnswer(gegeben);
    setVerdict(res);
    setRevealed(true);
    const retry = requeued.has(q.id);
    const wasMastered = (state.qstats[q.id]?.box ?? 0) >= 2;
    updateQuestionStat(q, res.ok);
    if (!wasMastered && (state.qstats[q.id]?.box ?? 0) >= 2) setNowMastered((n) => n + 1);
    if (gegeben !== undefined) {
      sound(res.ok ? 'correct' : 'wrong');
      if (!res.ok) vibrate([60, 40, 60]);
    }
    record('answer', { nodeId: q.nodeId, correct: res.ok, meta: { qid: q.id } });
    setResults((r) => [...r, { q, ok: res.ok, given: gegeben, retry }]);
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
    // Fehler und neue Fragen gehen irgendwann aus, dann geht es gemischt weiter statt ins Leere
    const gibtEs = (c: Config) => selectQuestions(scope, c).length > 0;
    const nochFalsch = gibtEs({ ...cfg, mode: 'mistakes' });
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
          {nochFalsch && <button className="btn primary big block" onClick={() => onRestart({ ...cfg, mode: 'mistakes' })}><RotateCcw size={18} /> Fehler wiederholen</button>}
          <button className={`btn big block ${nochFalsch ? '' : 'primary'}`} onClick={() => onRestart(gibtEs(cfg) ? cfg : { ...cfg, mode: 'mixed' })}><Zap size={18} /> Neue Runde</button>
          <button className="btn ghost block" onClick={() => (history.length > 1 ? history.back() : navigate('/'))}>Fertig</button>
        </div>
      </div>
    );
  }

  const progress = i / queue.length;
  const isRetry = queue.slice(0, i).some((x) => x.id === q.id);
  const weissNicht = revealed && !isAnswered(q, answer);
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
        {isRetry && <div className="chip warning" style={{ marginBottom: 10 }}><RotateCcw size={13} /> Zweiter Versuch</div>}
        <div className="tiny muted bold" style={{ marginBottom: 4 }}>Frage {i + 1} von {queue.length} · {state.nodes[q.nodeId]?.title}</div>
        <QuestionView q={q} answer={answer} onChange={setAnswer} revealed={revealed} order={order} onSubmit={check} onWeissNicht={() => werte({ ok: false })} verdict={weissNicht ? null : verdict?.ok} />
      </div>
      <div className={`quiz-footer ${revealed ? `feedback ${verdict?.ok ? 'ok' : weissNicht ? '' : 'bad'}` : ''}`}>
        <div className="inner">
          {revealed && verdict && (
            <>
              <div className="fb-title">
                {verdict.ok ? <CheckCircle2 size={26} /> : weissNicht ? <Lightbulb size={26} /> : <XCircle size={26} />}
                {verdict.ok ? ['Richtig!', 'Super!', 'Genau!', 'Klasse!', 'Stark!'][i % 5] : weissNicht ? 'Kein Problem!' : 'Leider falsch'}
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
              {!verdict.ok && !!state.nodes[q.nodeId]?.blocks.length && (
                <button className="btn block nachlesen" onClick={() => { tts.pause(); navigate(`/learn/${q.nodeId}?frage=${encodeURIComponent(q.id)}`); }}>
                  <BookOpen size={18} /> Im Kapitel nachlesen
                </button>
              )}
            </>
          )}
          {revealed ? (
            <button className={`btn big block ${verdict?.ok ? 'success' : weissNicht ? 'primary' : 'danger'}`} style={!verdict?.ok && !weissNicht ? { background: 'var(--error)', color: '#fff' } : undefined} onClick={next}>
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
          <button className="btn danger" onClick={() => { vergissOffen('runde'); history.length > 1 ? history.back() : navigate('/'); }}>Beenden</button>
        </div>
      </Sheet>
    </>
  );
}

/** Lernstand des gewählten Bereichs nach der Runde – wie die Fortschrittsanzeige einer Fahrschul-App. */
function ScopeMastery({ scope }: { scope: string }) {
  const s = scopeStats(scope);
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
