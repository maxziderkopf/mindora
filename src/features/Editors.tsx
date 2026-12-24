// Editoren: Lerninhalt (Auszeichnungssprache mit Live-Vorschau), Quizfragen, Karteikarten, Übungsaufgaben.
import { useEffect, useMemo, useState } from 'react';
import { Check, Eye, HelpCircle, Plus, Save, Trash2 } from 'lucide-react';
import { state, toast, uid, upsert, remove, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { blocksToMarkup, parseMarkup } from '../lib/markup';
import { newSrs } from '../lib/srs';
import type { AnswerMode, Card, Exercise, ExerciseMode, Question, QuestionType } from '../lib/types';
import { BlockView } from '../components/BlockView';
import { Segmented, Sheet, TopBar, confirmDialog } from '../components/ui';
import { VISUALS } from '../visuals';

const HELP = `# Überschrift
Normaler Absatz mit **fett**, ==markiert==, \`code\` und Formeln wie $f(x) = x^2$.

> Merke: Wichtiger Merksatz (auch: > Tipp:, > Achtung:, > Info:)

! Beispiel: Titel des Beispiels
Text des Beispiels (bis zur Leerzeile)

+ Ausführlich: Für Neugierige
Längere Erklärung, die man aufklappen kann

1. Erster Schritt
2. Zweiter Schritt

- Aufzählung
- noch ein Punkt

$$ f'(x) = n \\cdot x^{n-1} || Potenzregel $$

\`\`\`python
print("Hallo")
\`\`\`

[grafik:function-plot fn="x^2" tangent=true]
[bild:<Material-ID> Bildunterschrift]

= Zusammenfassung
- Punkt 1
- Punkt 2`;

export function LessonEditor({ id }: { id: string }) {
  const app = useStore();
  const node = app.nodes[id];
  const [src, setSrc] = useState(() => (node ? blocksToMarkup(node.blocks) : ''));
  const [tab, setTab] = useState<'edit' | 'preview'>('edit');
  const [help, setHelp] = useState(false);
  const [dirty, setDirty] = useState(false);
  const blocks = useMemo(() => parseMarkup(src), [src]);
  const images = Object.values(app.materials).filter((m) => m.kind === 'image');
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  if (!node) return <><TopBar title="Kapitel" /><div className="page">Kapitel nicht gefunden.</div></>;
  const save = () => {
    // Block-IDs stabil halten, wo sich der Inhalt nicht geändert hat (Lesefortschritt bleibt erhalten)
    const old = new Map(node.blocks.map((b) => [JSON.stringify({ ...b, id: '' }), b.id]));
    const merged = blocks.map((b) => ({ ...b, id: old.get(JSON.stringify({ ...b, id: '' })) ?? b.id }));
    upsert('nodes', { ...node, blocks: merged });
    setDirty(false);
    toast('Lerninhalt gespeichert', 'success');
  };
  return (
    <>
      <TopBar
        title="Lerninhalt bearbeiten"
        sub={node.title}
        backTo={`/topic/${id}`}
        right={
          <>
            <button className="iconbtn" aria-label="Hilfe zur Formatierung" onClick={() => setHelp(true)}><HelpCircle size={20} /></button>
            <button className="btn sm primary" onClick={save} disabled={!dirty}><Save size={16} /> Speichern</button>
          </>
        }
      />
      <div className="page stack">
        <div className="row between wrap">
          <Segmented value={tab} onChange={setTab} options={[{ value: 'edit', label: 'Bearbeiten' }, { value: 'preview', label: <><Eye size={14} style={{ verticalAlign: -2 }} /> Vorschau</> }]} />
          <span className="tiny muted">{blocks.length} Abschnitte</span>
        </div>
        {tab === 'edit' ? (
          <>
            <textarea
              className="textarea mono"
              style={{ minHeight: '55vh' }}
              value={src}
              placeholder={'# Überschrift\n\nSchreibe hier deinen Lerninhalt …\n\nTipp: Oben rechts auf ? tippen für alle Formatierungen.'}
              onChange={(e) => {
                setSrc(e.target.value);
                setDirty(true);
              }}
            />
            <div className="row wrap" style={{ gap: 6 }}>
              {[['> Merke: ', 'Merke'], ['! Beispiel: ', 'Beispiel'], ['+ Ausführlich: ', 'Ausführlich'], ['1. ', 'Schritte'], ['$$  $$', 'Formel'], ['= Zusammenfassung\n- ', 'Zusammenfassung']].map(([ins, label]) => (
                <button key={label} className="chip" onClick={() => { setSrc((s) => s + (s.endsWith('\n\n') || !s ? '' : '\n\n') + ins); setDirty(true); }}>+ {label}</button>
              ))}
            </div>
          </>
        ) : (
          <div className="card lesson">
            {blocks.length ? blocks.map((b) => <BlockView key={b.id} block={b} />) : <p className="muted">Noch kein Inhalt.</p>}
          </div>
        )}
      </div>
      <Sheet open={help} onClose={() => setHelp(false)} title="So formatierst du Lerninhalte" wide>
        <pre className="textarea mono" style={{ whiteSpace: 'pre-wrap', minHeight: 0 }}>{HELP}</pre>
        <div className="label" style={{ margin: '14px 0 6px' }}>Verfügbare interaktive Grafiken</div>
        <div className="list">
          {Object.entries(VISUALS).map(([k, v]) => (
            <div key={k} className="list-item" style={{ cursor: 'default' }}>
              <div className="grow">
                <div className="small bold">{v.label}</div>
                <code className="tiny">{v.example}</code>
              </div>
            </div>
          ))}
        </div>
        {images.length > 0 && (
          <>
            <div className="label" style={{ margin: '14px 0 6px' }}>Deine Bilder</div>
            {images.map((m) => (
              <div key={m.id} className="row small" style={{ padding: '4px 0' }}>
                <code>[bild:{m.id} {m.title}]</code>
              </div>
            ))}
          </>
        )}
      </Sheet>
    </>
  );
}

// ---------- Quizfrage ----------

export function QuestionEditor({ open, onClose, nodeId, question }: { open: boolean; onClose: () => void; nodeId: string; question?: Question }) {
  const [type, setType] = useState<QuestionType>('single');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correct, setCorrect] = useState<number[]>([0]);
  const [answers, setAnswers] = useState('');
  const [mode, setMode] = useState<AnswerMode>('text');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  useEffect(() => {
    if (!open) return;
    setType(question?.type ?? 'single');
    setPrompt(question?.prompt ?? '');
    setOptions(question?.options?.length ? question.options : ['', '', '', '']);
    setCorrect(question?.correct ?? [question?.type === 'truefalse' ? 1 : 0]);
    setAnswers((question?.answers ?? []).join('\n'));
    setMode(question?.answerMode ?? 'text');
    setExplanation(question?.explanation ?? '');
    setDifficulty(question?.difficulty ?? 1);
  }, [open, question]);
  const valid =
    prompt.trim() &&
    (type === 'input' ? answers.trim() : type === 'truefalse' ? true : options.filter((o) => o.trim()).length >= 2 && correct.length > 0 && correct.every((c) => options[c]?.trim()));
  const save = () => {
    const opts = options.map((o) => o.trim());
    const keep = opts.map((o, i) => [o, i] as const).filter(([o]) => o);
    const remap = new Map(keep.map(([, i], k) => [i, k]));
    upsert('questions', {
      id: question?.id ?? uid(),
      nodeId,
      type,
      prompt: prompt.trim(),
      options: type === 'single' || type === 'multi' ? keep.map(([o]) => o) : undefined,
      correct: type === 'input' ? undefined : type === 'truefalse' ? [correct[0] === 0 ? 0 : 1] : correct.map((c) => remap.get(c)!).filter((x) => x !== undefined),
      answers: type === 'input' ? answers.split('\n').map((a) => a.trim()).filter(Boolean) : undefined,
      answerMode: type === 'input' ? mode : undefined,
      explanation: explanation.trim(),
      difficulty,
    } as Question);
    toast(question ? 'Frage gespeichert' : 'Frage hinzugefügt', 'success');
    onClose();
  };
  // Code-Fragen (Zeile antippen / sortieren) stammen aus Inhaltspaketen: ansehen und löschen
  if (question && (question.type === 'line' || question.type === 'order')) {
    return (
      <Sheet open={open} onClose={onClose} title="Code-Frage">
        <div className="stack">
          <p className="small muted">{question.type === 'line' ? 'Fehlerhafte Zeile antippen' : 'Zeilen sortieren'} – dieser Fragetyp kommt aus einem Inhaltspaket und lässt sich hier nur ansehen.</p>
          <div className="bold">{question.prompt}</div>
          <pre className="textarea mono" style={{ whiteSpace: 'pre-wrap', minHeight: 0 }}>{(question.lines ?? []).map((l, i) => `${i + 1}  ${l}`).join('\n')}</pre>
          {question.explanation && <p className="small">{question.explanation}</p>}
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button className="btn danger sm" onClick={async () => { if (await confirmDialog('Frage löschen?', { danger: true, ok: 'Löschen' })) { remove('questions', [question.id]); onClose(); } }}><Trash2 size={15} /> Löschen</button>
            <button className="btn" onClick={onClose}>Schließen</button>
          </div>
        </div>
      </Sheet>
    );
  }
  return (
    <Sheet open={open} onClose={onClose} title={question ? 'Frage bearbeiten' : 'Neue Frage'}>
      <div className="stack">
        <Segmented value={type} onChange={(t) => { setType(t); if (t === 'truefalse') setCorrect([1]); else if (t !== 'multi') setCorrect([correct[0] ?? 0]); }} options={[
          { value: 'single', label: 'Eine Antwort' }, { value: 'multi', label: 'Mehrere' }, { value: 'truefalse', label: 'Richtig/Falsch' }, { value: 'input', label: 'Eingabe' },
        ]} />
        <div className="field">
          <label>Frage</label>
          <textarea className="textarea" style={{ minHeight: 80 }} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Formeln mit $...$, z. B. $x^2$" />
        </div>
        {(type === 'single' || type === 'multi') && (
          <div className="field">
            <label>Antwortmöglichkeiten – richtige {type === 'multi' ? 'Antworten' : 'Antwort'} antippen</label>
            {options.map((o, i) => (
              <div key={i} className="row">
                <button className={`iconbtn filled ${correct.includes(i) ? 'on' : ''}`} style={correct.includes(i) ? { background: 'var(--success)', color: '#052' } : undefined} aria-label="Als richtig markieren"
                  onClick={() => setCorrect(type === 'multi' ? (correct.includes(i) ? correct.filter((c) => c !== i) : [...correct, i]) : [i])}>
                  <Check size={18} />
                </button>
                <input className="input" value={o} placeholder={`Antwort ${String.fromCharCode(65 + i)}`} onChange={(e) => setOptions(options.map((x, k) => (k === i ? e.target.value : x)))} />
                {options.length > 2 && <button className="iconbtn sm" aria-label="Entfernen" onClick={() => { setOptions(options.filter((_, k) => k !== i)); setCorrect(correct.filter((c) => c !== i).map((c) => (c > i ? c - 1 : c))); }}><Trash2 size={15} /></button>}
              </div>
            ))}
            {options.length < 6 && <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setOptions([...options, ''])}><Plus size={15} /> Antwort</button>}
          </div>
        )}
        {type === 'truefalse' && (
          <div className="field">
            <label>Die Aussage ist …</label>
            <Segmented value={correct[0] === 0 ? 0 : 1} onChange={(v) => setCorrect([v])} options={[{ value: 1, label: 'richtig' }, { value: 0, label: 'falsch' }]} />
          </div>
        )}
        {type === 'input' && (
          <>
            <div className="field">
              <label>Akzeptierte Antworten (eine pro Zeile)</label>
              <textarea className="textarea" style={{ minHeight: 70 }} value={answers} onChange={(e) => setAnswers(e.target.value)} />
            </div>
            <div className="field">
              <label>Auswertung</label>
              <Segmented value={mode} onChange={setMode} options={[{ value: 'text', label: 'Text (tippfehlertolerant)' }, { value: 'number', label: 'Zahl' }, { value: 'expr', label: 'Mathe-Term' }, { value: 'vokabel', label: 'Vokabel' }]} />
              <span className="hint">{mode === 'expr' ? 'Terme werden mathematisch verglichen: 2x+2 und 2(x+1) gelten beide als richtig.' : mode === 'number' ? '3,5 und 3.5 werden erkannt; Einheiten am Ende werden ignoriert.' : 'Groß-/Kleinschreibung und kleine Tippfehler werden toleriert.'}</span>
            </div>
          </>
        )}
        <div className="field">
          <label>Erklärung (wird nach dem Beantworten gezeigt)</label>
          <textarea className="textarea" style={{ minHeight: 70 }} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
        </div>
        <div className="field">
          <label>Schwierigkeit</label>
          <Segmented value={difficulty} onChange={setDifficulty} options={[{ value: 1, label: 'leicht' }, { value: 2, label: 'mittel' }, { value: 3, label: 'schwer' }]} />
        </div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          {question ? <button className="btn danger sm" onClick={async () => { if (await confirmDialog('Frage löschen?', { danger: true, ok: 'Löschen' })) { remove('questions', [question.id]); onClose(); } }}><Trash2 size={15} /> Löschen</button> : <span />}
          <div className="row">
            <button className="btn ghost" onClick={onClose}>Abbrechen</button>
            <button className="btn primary" disabled={!valid} onClick={save}>Speichern</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// ---------- Karteikarte ----------

export function CardEditor({ open, onClose, nodeId, card }: { open: boolean; onClose: () => void; nodeId: string; card?: Card }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [keepOpen, setKeepOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    setFront(card?.front ?? '');
    setBack(card?.back ?? '');
  }, [open, card]);
  const save = () => {
    upsert('cards', { id: card?.id ?? uid(), nodeId, front: front.trim(), back: back.trim(), srs: card?.srs ?? newSrs() } as Card);
    toast(card ? 'Karte gespeichert' : 'Karte hinzugefügt', 'success');
    if (keepOpen && !card) {
      setFront('');
      setBack('');
    } else onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={card ? 'Karte bearbeiten' : 'Neue Karteikarte'}>
      <div className="stack">
        <div className="field">
          <label>Vorderseite (Frage)</label>
          <textarea className="textarea" style={{ minHeight: 80 }} autoFocus value={front} onChange={(e) => setFront(e.target.value)} />
        </div>
        <div className="field">
          <label>Rückseite (Antwort)</label>
          <textarea className="textarea" style={{ minHeight: 80 }} value={back} onChange={(e) => setBack(e.target.value)} />
        </div>
        {!card && <label className="checkbox small"><input type="checkbox" checked={keepOpen} onChange={(e) => setKeepOpen(e.target.checked)} /> Nach dem Speichern weitere Karte anlegen</label>}
        <div className="row" style={{ justifyContent: 'space-between' }}>
          {card ? <button className="btn danger sm" onClick={async () => { if (await confirmDialog('Karte löschen?', { danger: true, ok: 'Löschen' })) { remove('cards', [card.id]); onClose(); } }}><Trash2 size={15} /> Löschen</button> : <span />}
          <div className="row">
            <button className="btn ghost" onClick={onClose}>Abbrechen</button>
            <button className="btn primary" disabled={!front.trim() || !back.trim()} onClick={save}>Speichern</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// ---------- Übungsaufgabe ----------

export function ExerciseEditor({ open, onClose, nodeId, exercise }: { open: boolean; onClose: () => void; nodeId: string; exercise?: Exercise }) {
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<ExerciseMode>('number');
  const [answer, setAnswer] = useState('');
  const [hints, setHints] = useState('');
  const [solution, setSolution] = useState('');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(2);
  const [solutionCode, setSolutionCode] = useState('');
  const [explain, setExplain] = useState('');
  useEffect(() => {
    if (!open) return;
    setSolutionCode(exercise?.solutionCode ?? '');
    setExplain(exercise?.explain ?? '');
    setTitle(exercise?.title ?? '');
    setPrompt(exercise?.prompt ?? '');
    setMode(exercise?.mode ?? 'number');
    setAnswer(exercise?.answer ?? '');
    setHints((exercise?.hints ?? []).join('\n'));
    setSolution((exercise?.solution ?? []).join('\n'));
    setDifficulty(exercise?.difficulty ?? 2);
  }, [open, exercise]);
  const save = () => {
    upsert('exercises', {
      id: exercise?.id ?? uid(), nodeId, title: title.trim() || undefined, prompt: prompt.trim(), mode, answer: answer.trim(),
      solutionCode: mode === 'self' ? solutionCode : undefined, explain: mode === 'self' ? explain.trim() || undefined : undefined, lang: mode === 'self' ? exercise?.lang ?? 'cpp' : undefined,
      hints: hints.split('\n').map((h) => h.trim()).filter(Boolean), solution: solution.split('\n').map((h) => h.trim()).filter(Boolean), difficulty,
    } as Exercise);
    toast('Aufgabe gespeichert', 'success');
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={exercise ? 'Aufgabe bearbeiten' : 'Neue Übungsaufgabe'}>
      <div className="stack">
        <div className="field"><label>Titel (optional)</label><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="field"><label>Aufgabenstellung</label><textarea className="textarea" style={{ minHeight: 80 }} value={prompt} onChange={(e) => setPrompt(e.target.value)} /></div>
        <div className="field">
          <label>Art der Lösung</label>
          <Segmented value={mode} onChange={setMode} options={[{ value: 'number', label: 'Zahl' }, { value: 'expr', label: 'Term' }, { value: 'equation', label: 'Gleichung lösen' }, { value: 'text', label: 'Text' }, { value: 'self', label: 'Code (Selbstvergleich)' }]} />
          <span className="hint">
            {mode === 'expr' ? 'Lösung als Term, z. B. 6x + 2. Jede Zeile des Rechenwegs wird auf Gleichwertigkeit geprüft.' : mode === 'equation' ? 'Lösung wie „x = 3“ oder mehrere: „x = -2; x = 2“. Jede Umformung im Rechenweg wird geprüft.' : mode === 'number' ? 'Zahl, z. B. 12,5. Rechnungen wie „= 2·5 = 10“ im Rechenweg werden nachgerechnet.' : mode === 'self' ? 'Programmieraufgabe: Du schreibst deine Lösung und vergleichst sie mit der Musterlösung.' : 'Mehrere akzeptierte Antworten mit | trennen.'}
          </span>
        </div>
        {mode === 'self' ? (
          <>
            <div className="field"><label>Musterlösung (Code)</label><textarea className="textarea mono" style={{ minHeight: 140 }} value={solutionCode} onChange={(e) => setSolutionCode(e.target.value)} /></div>
            <div className="field"><label>Erklärung zur Lösung</label><textarea className="textarea" style={{ minHeight: 70 }} value={explain} onChange={(e) => setExplain(e.target.value)} /></div>
          </>
        ) : (
          <div className="field"><label>Lösung</label><input className="input" value={answer} onChange={(e) => setAnswer(e.target.value)} /></div>
        )}
        <div className="field"><label>Hilfestellungen (eine pro Zeile, werden nacheinander gezeigt)</label><textarea className="textarea" style={{ minHeight: 70 }} value={hints} onChange={(e) => setHints(e.target.value)} /></div>
        <div className="field"><label>Lösungsweg (ein Schritt pro Zeile)</label><textarea className="textarea" style={{ minHeight: 90 }} value={solution} onChange={(e) => setSolution(e.target.value)} /></div>
        <div className="field"><label>Schwierigkeit</label><Segmented value={difficulty} onChange={setDifficulty} options={[{ value: 1, label: 'leicht' }, { value: 2, label: 'mittel' }, { value: 3, label: 'schwer' }]} /></div>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          {exercise ? <button className="btn danger sm" onClick={async () => { if (await confirmDialog('Aufgabe löschen?', { danger: true, ok: 'Löschen' })) { remove('exercises', [exercise.id]); onClose(); } }}><Trash2 size={15} /> Löschen</button> : <span />}
          <div className="row">
            <button className="btn ghost" onClick={onClose}>Abbrechen</button>
            <button className="btn primary" disabled={!prompt.trim() || (mode === 'self' ? !solutionCode.trim() : !answer.trim())} onClick={save}>Speichern</button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

/** Speichert vom Assistenten erzeugte Fragen/Karten in einem Kapitel. */
export function saveGenerated(nodeId: string, gen: { questions?: Partial<Question>[]; cards?: { front: string; back: string }[] }) {
  const qs = (gen.questions ?? []).map((q) => ({ explanation: '', difficulty: 1, ...q, id: uid(), nodeId }) as Question);
  const cs = (gen.cards ?? []).map((c) => ({ id: uid(), nodeId, front: c.front, back: c.back, srs: newSrs(), generated: true }) as Card);
  if (qs.length) upsert('questions', qs);
  if (cs.length) upsert('cards', cs);
  toast(`${qs.length} Fragen und ${cs.length} Karten in „${state.nodes[nodeId]?.title}“ gespeichert`, 'success');
  return { questions: qs.length, cards: cs.length };
}

export function goEdit(id: string) {
  navigate(`/edit/${id}`);
}
