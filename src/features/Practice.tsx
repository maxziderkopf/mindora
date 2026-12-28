// Übungsmodus: Aufgaben lösen, Rechenweg eingeben und Zeile für Zeile prüfen lassen, Hilfen schrittweise.
import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, CircleHelp, Eye, HelpCircle, Lightbulb, XCircle } from 'lucide-react';
import { nachPlatz, scopeLabel, scopeNodeIds, state, useStore, updateProfile } from '../lib/store';
import { navigate } from '../lib/router';
import { checkExercise, checkSteps, type StepStatus } from '../lib/answerCheck';
import { record, startStudyTimer } from '../lib/activity';
import { sound, vibrate } from '../lib/sound';
import type { Exercise } from '../lib/types';
import { CodeView, RichText } from '../components/RichText';
import { Empty, ProgressBar, TopBar } from '../components/ui';

const MATH_KEYS = ['x', '^', '(', ')', '=', '/', '*', 'sqrt(', 'π'];

export function PracticePage({ scope }: { scope: string }) {
  useStore();
  const list = useMemo(() => {
    const ids = new Set(scopeNodeIds(scope));
    return Object.values(state.exercises).filter((e) => ids.has(e.nodeId)).sort((a, b) => a.difficulty - b.difficulty || nachPlatz(a, b));
  }, [scope]);
  const [i, setI] = useState(0);
  const [solvedCount, setSolved] = useState(0);
  useEffect(() => {
    updateProfile({ lastPosition: { route: `/practice/${scope}`, label: `Üben: ${scopeLabel(scope)}`, sub: 'Übungsmodus', ts: Date.now() } });
    return startStudyTimer(state.nodes[scope] ? scope : undefined);
  }, []);
  if (!list.length)
    return (
      <>
        <TopBar title="Übungsmodus" backTo={state.nodes[scope] ? `/topic/${scope}` : '/'} />
        <div className="page"><Empty icon="pencil" title="Keine Übungsaufgaben" text="Lege im Kapitel unter „Aufgaben“ eigene Übungen an." /></div>
      </>
    );
  const ex = list[i % list.length];
  return (
    <>
      <TopBar title="Übungsmodus" sub={`${scopeLabel(scope)} · Aufgabe ${(i % list.length) + 1}/${list.length}`} backTo={state.nodes[scope] ? `/topic/${scope}` : '/'} right={<span className="chip success tiny">{solvedCount} gelöst</span>} />
      <ProgressBar value={((i % list.length) + 1) / list.length} className="success" />
      {ex.mode === 'self' ? (
        <SelfExercise key={ex.id + i} ex={ex} onSolved={() => setSolved((s) => s + 1)} onNext={() => setI(i + 1)} />
      ) : (
        <ExerciseRunner key={ex.id + i} ex={ex} onSolved={() => setSolved((s) => s + 1)} onNext={() => setI(i + 1)} />
      )}
    </>
  );
}

function ExerciseRunner({ ex, onSolved, onNext }: { ex: Exercise; onSolved: () => void; onNext: () => void }) {
  const [steps, setSteps] = useState('');
  const [stepStatus, setStepStatus] = useState<StepStatus[] | null>(null);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<{ ok: boolean; note?: string } | null>(null);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const lines = steps.split('\n');
  const canCheckSteps = ex.mode !== 'text';

  const checkWay = () => {
    setStepStatus(checkSteps(ex, lines));
  };
  const submit = () => {
    const r = checkExercise(ex, answer);
    setResult(r);
    setAttempts((a) => a + 1);
    if (r.ok) {
      sound('correct');
      
      record('exercise', { nodeId: ex.nodeId, correct: true, meta: { hints, attempts: attempts + 1, solutionShown: showSolution } });
      onSolved();
      
    } else {
      sound('wrong');
      vibrate(80);
      record('exercise', { nodeId: ex.nodeId, correct: false });
      if (canCheckSteps && steps.trim()) checkWay();
    }
  };
  const firstWrong = stepStatus?.findIndex((s) => s === 'wrong') ?? -1;
  const placeholder =
    ex.mode === 'expr' ? 'f\'(x) = 3·2x + 2\n= 6x + 2' : ex.mode === 'equation' ? '2x + 4 = 10   | -4\n2x = 6        | :2\nx = 3' : ex.mode === 'number' ? 'A = 3 · 4 = 12' : 'Deine Überlegungen …';
  return (
    <div className="page narrow stack-lg">
      <div className="card">
        <div className="row between" style={{ marginBottom: 8 }}>
          <span className="chip tiny">{['', '● leicht', '●● mittel', '●●● schwer'][ex.difficulty]}</span>
          <span className="tiny muted">{state.nodes[ex.nodeId]?.title}</span>
        </div>
        {ex.title && <h2 style={{ marginBottom: 8 }}>{ex.title}</h2>}
        <div style={{ fontSize: '1.08rem', lineHeight: 1.6 }}><RichText text={ex.prompt} /></div>
      </div>

      <div className="field">
        <label>{ex.mode === 'text' ? 'Deine Notizen (freiwillig)' : 'Dein Rechenweg (freiwillig, ein Schritt pro Zeile)'}</label>
        <div style={{ position: 'relative' }}>
          <textarea
            className="textarea mono"
            style={{ minHeight: 140, paddingLeft: stepStatus ? 40 : 14, lineHeight: '1.75rem' }}
            value={steps}
            placeholder={placeholder}
            onChange={(e) => {
              setSteps(e.target.value);
              setStepStatus(null);
            }}
          />
          {stepStatus && (
            <div style={{ position: 'absolute', left: 10, top: 12, lineHeight: '1.75rem', pointerEvents: 'none' }}>
              {stepStatus.map((s, k) => (
                <div key={k} style={{ height: '1.75rem', display: 'flex', alignItems: 'center' }}>
                  {s === 'ok' ? <CheckCircle2 size={16} color="var(--success)" /> : s === 'wrong' ? <XCircle size={16} color="var(--error)" /> : lines[k]?.trim() ? <CircleHelp size={16} color="var(--muted)" /> : null}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="row wrap" style={{ gap: 6 }}>
          {ex.mode !== 'text' && MATH_KEYS.map((k) => (
            <button key={k} className="chip" style={{ fontFamily: 'var(--mono)' }} onClick={() => { setSteps((s) => s + k); setStepStatus(null); }}>{k}</button>
          ))}
          {canCheckSteps && <button className="btn sm" style={{ marginLeft: 'auto' }} disabled={!steps.trim()} onClick={checkWay}>Rechenweg prüfen</button>}
        </div>
        {stepStatus && (
          <div className={`callout ${firstWrong >= 0 ? 'achtung' : 'tipp'} small`}>
            <div>
              {firstWrong >= 0
                ? `In Zeile ${firstWrong + 1} steckt vermutlich ein Fehler: „${lines[firstWrong].trim()}“. Rechne diese Zeile noch einmal nach.`
                : stepStatus.some((s) => s === 'ok')
                  ? 'Alle prüfbaren Zeilen stimmen. Weiter so!'
                  : `Die Zeilen konnten nicht automatisch geprüft werden. Schreibe sie so: „${ex.mode === 'number' ? '3 · 4 = 12' : ex.mode === 'expr' ? '= 6x + 2' : '2x = 6'}“.`}
              {' '}<span className="muted">(✓ richtig · ✗ falsch · ? nicht prüfbar)</span>
            </div>
          </div>
        )}
      </div>

      <div className="field">
        <label>Ergebnis</label>
        <div className="row">
          <input
            className={`input answer-input ${result ? (result.ok ? 'ok' : 'bad') : ''}`}
            value={answer}
            placeholder={ex.mode === 'equation' ? `${ex.variable ?? 'x'} = …` : ex.mode === 'expr' ? 'Term …' : ex.mode === 'number' ? 'Zahl …' : 'Antwort …'}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (result && !result.ok) setResult(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && answer.trim() && !result?.ok && submit()}
            disabled={!!result?.ok}
          />
        </div>
        {result && (
          <div className={`callout ${result.ok ? 'tipp' : 'achtung'}`}>
            {result.ok ? <CheckCircle2 className="callout-icon" size={20} /> : <XCircle className="callout-icon" size={20} />}
            <div>
              <div className="callout-title">{result.ok ? 'Richtig gelöst!' : 'Noch nicht richtig'}</div>
              {result.note ?? (result.ok ? (hints ? `Mit ${hints} Hilfe(n) gelöst.` : 'Ohne Hilfe – stark!') : 'Versuche es noch einmal oder hol dir eine Hilfestellung.')}
            </div>
          </div>
        )}
      </div>

      {hints > 0 && (
        <div className="stack">
          {ex.hints.slice(0, hints).map((h, k) => (
            <div key={k} className="callout info small">
              <Lightbulb className="callout-icon" size={18} />
              <div><div className="callout-title">Hilfe {k + 1}</div><RichText text={h} /></div>
            </div>
          ))}
        </div>
      )}
      {showSolution && (
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Lösungsweg</h3>
          <ol className="steps">
            {ex.solution.map((s, k) => <li key={k}><span><RichText text={s} /></span></li>)}
          </ol>
          <div className="chip success" style={{ marginTop: 12 }}>Lösung: <RichText text={ex.answer.replace(/\|/g, ' oder ')} /></div>
        </div>
      )}

      <div className="row wrap">
        {!result?.ok && <button className="btn primary big grow" disabled={!answer.trim()} onClick={submit}>Lösung prüfen</button>}
        {result?.ok && <button className="btn success big grow" onClick={onNext}>Nächste Aufgabe <ChevronRight size={18} /></button>}
        {hints < ex.hints.length && !result?.ok && (
          <button className="btn big" onClick={() => setHints(hints + 1)}><HelpCircle size={18} /> Hilfe {hints + 1}/{ex.hints.length}</button>
        )}
        {!showSolution && <button className="btn ghost" onClick={() => setShowSolution(true)}><Eye size={16} /> Lösung zeigen</button>}
        {!result?.ok && <button className="btn ghost" onClick={onNext}>Überspringen</button>}
        <button className="btn ghost" onClick={() => navigate(`/assistant?node=${ex.nodeId}`)}>Claude fragen</button>
      </div>
    </div>
  );
}


/** Programmieraufgabe: selbst lösen, Musterlösung vergleichen, ehrlich selbst bewerten. */
function SelfExercise({ ex, onSolved, onNext }: { ex: Exercise; onSolved: () => void; onNext: () => void }) {
  const [code, setCode] = useState('');
  const [hints, setHints] = useState(0);
  const [shown, setShown] = useState(false);
  const [rated, setRated] = useState<boolean | null>(null);
  const rate = (ok: boolean) => {
    setRated(ok);
    record('exercise', { nodeId: ex.nodeId, correct: ok, meta: { self: true, hints } });
    if (ok) {
      sound('correct');
      onSolved();
    }
  };
  return (
    <div className="page narrow stack-lg">
      <div className="card">
        <div className="row between" style={{ marginBottom: 8 }}>
          <span className="chip tiny">{['', '● Einsteiger', '●● Fortgeschritten', '●●● Knifflig'][ex.difficulty]}</span>
          <span className="tiny muted">{state.nodes[ex.nodeId]?.title}</span>
        </div>
        {ex.title && <h2 style={{ marginBottom: 8 }}>{ex.title}</h2>}
        <div style={{ fontSize: '1.05rem', lineHeight: 1.6 }}><RichText text={ex.prompt} /></div>
      </div>
      <div className="field">
        <label>Deine Lösung</label>
        <textarea className="textarea mono" style={{ minHeight: 200 }} value={code} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          placeholder={(ex.lang ?? 'cpp') === 'cpp' ? '#include <iostream>\n\nint main()\n{\n    \n}' : 'Deine Lösung …'} onChange={(e) => setCode(e.target.value)} />
        <span className="hint">Schreib hier oder auf Papier bzw. in deiner Entwicklungsumgebung – verglichen wird mit der Musterlösung.</span>
      </div>
      {hints > 0 && ex.hints.slice(0, hints).map((h, k) => (
        <div key={k} className="callout info small"><Lightbulb className="callout-icon" size={18} /><div><div className="callout-title">Tipp {k + 1}</div><RichText text={h} /></div></div>
      ))}
      {shown && (
        <div className="stack">
          <div className="label">Musterlösung</div>
          <CodeView code={ex.solutionCode ?? ex.answer} lang={ex.lang ?? 'cpp'} />
          {ex.explain && <div className="callout tipp small"><div><div className="callout-title">Warum so?</div><RichText text={ex.explain} /></div></div>}
          {rated === null ? (
            <div className="card flat">
              <div className="bold" style={{ marginBottom: 10 }}>Hattest du es im Wesentlichen richtig?</div>
              <div className="row">
                <button className="btn success grow" onClick={() => rate(true)}><CheckCircle2 size={18} /> Ja</button>
                <button className="btn danger grow" onClick={() => rate(false)}><XCircle size={18} /> Noch nicht</button>
              </div>
            </div>
          ) : (
            <div className={`callout ${rated ? 'tipp' : 'achtung'} small`}><div>{rated ? 'Stark – weiter so!' : 'Kein Problem. Schreib die Lösung einmal selbst ab und versuch die Aufgabe später noch einmal.'}</div></div>
          )}
        </div>
      )}
      <div className="row wrap">
        {!shown && <button className="btn primary big grow" onClick={() => setShown(true)}><Eye size={18} /> Musterlösung zeigen</button>}
        {shown && <button className="btn primary big grow" onClick={onNext}>Nächste Aufgabe <ChevronRight size={18} /></button>}
        {!shown && hints < ex.hints.length && <button className="btn big" onClick={() => setHints(hints + 1)}><HelpCircle size={18} /> Tipp</button>}
        <button className="btn ghost" onClick={() => navigate(`/assistant?node=${ex.nodeId}`)}>Claude fragen</button>
      </div>
    </div>
  );
}
