// Darstellung einer Frage (Quiz und Prüfung). Antworten werden mit Original-Indizes gespeichert,
// die Reihenfolge der Optionen kann gemischt werden.
import { useEffect, useRef } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import type { Question } from '../lib/types';
import { Inline, RichText } from './RichText';
import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';

const KEYS = 'ABCDEF';
const MATH_KEYS = ['x', '^', '(', ')', '/', '*', 'sqrt(', 'π', 'e', 'ln(', 'sin(', 'cos('];

export function readQuestion(q: Question) {
  const opts = q.type === 'single' || q.type === 'multi' ? (q.options ?? []).map((o, i) => `${KEYS[i]}: ${toSpeech(o)}`).join('. ') : '';
  tts.speakOnce(`${toSpeech(q.prompt)}. ${opts}`);
}

export function QuestionView({
  q, answer, onChange, revealed, order, onSubmit, verdict,
}: {
  q: Question; answer: any; onChange: (a: any) => void; revealed: boolean; order?: number[]; onSubmit?: () => void; verdict?: boolean | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const idx = order ?? (q.options ?? []).map((_, i) => i);
  const correct = new Set(q.correct ?? []);

  useEffect(() => {
    if (q.type === 'input' && !revealed) setTimeout(() => inputRef.current?.focus(), 80);
  }, [q.id, revealed]);

  // Tastatur: 1–6 wählt Antworten
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (revealed || (e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const n = parseInt(e.key, 10);
      if (q.type === 'truefalse' && (n === 1 || n === 2)) onChange(n === 1 ? 1 : 0);
      if ((q.type === 'single' || q.type === 'multi') && n >= 1 && n <= idx.length) {
        const real = idx[n - 1];
        if (q.type === 'single') onChange(real);
        else {
          const cur: number[] = Array.isArray(answer) ? answer : [];
          onChange(cur.includes(real) ? cur.filter((x) => x !== real) : [...cur, real]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [q, answer, revealed, idx]);

  const optClass = (real: number, selected: boolean) => {
    if (!revealed) return selected ? 'selected' : '';
    if (correct.has(real)) return selected ? 'correct' : q.type === 'multi' ? 'missed' : 'correct';
    return selected ? 'wrong' : '';
  };

  return (
    <div className="question-card" key={q.id}>
      <div className="q-meta">
        <span className="chip tiny">{q.type === 'single' ? 'Eine Antwort' : q.type === 'multi' ? 'Mehrere Antworten möglich' : q.type === 'truefalse' ? 'Richtig oder falsch?' : 'Antwort eingeben'}</span>
        <span className="chip tiny">{['', '● leicht', '●● mittel', '●●● schwer'][q.difficulty]}</span>
        {q.generated && <span className="chip tiny warning">erzeugt</span>}
        <button className="iconbtn sm" style={{ marginLeft: 'auto' }} aria-label="Frage vorlesen" onClick={() => readQuestion(q)}>
          <Volume2 size={16} />
        </button>
      </div>
      <div className="q-prompt">
        <RichText text={q.prompt} />
      </div>
      {(q.type === 'single' || q.type === 'multi') && (
        <div className="options">
          {idx.map((real, pos) => {
            const selected = q.type === 'single' ? answer === real : Array.isArray(answer) && answer.includes(real);
            return (
              <button
                key={real}
                className={`option ${q.type === 'multi' ? 'multi' : ''} ${optClass(real, selected)}`}
                disabled={revealed}
                onClick={() => {
                  if (q.type === 'single') onChange(real);
                  else {
                    const cur: number[] = Array.isArray(answer) ? answer : [];
                    onChange(cur.includes(real) ? cur.filter((x) => x !== real) : [...cur, real]);
                  }
                }}
              >
                <span className="key">{revealed && correct.has(real) ? <Check size={16} /> : revealed && selected ? <X size={16} /> : KEYS[pos]}</span>
                <span className="grow"><Inline text={q.options![real]} /></span>
              </button>
            );
          })}
        </div>
      )}
      {q.type === 'truefalse' && (
        <div className="tf-buttons">
          {[1, 0].map((v) => {
            const selected = answer === v;
            return (
              <button key={v} className={`option ${optClass(v, selected)}`} disabled={revealed} onClick={() => onChange(v)}>
                <span style={{ fontSize: 28 }}>{v ? '👍' : '👎'}</span>
                {v ? 'Richtig' : 'Falsch'}
              </button>
            );
          })}
        </div>
      )}
      {q.type === 'input' && (
        <div>
          <input
            ref={inputRef}
            className={`input answer-input ${revealed ? (verdict ? 'ok' : 'bad') : ''}`}
            value={answer ?? ''}
            disabled={revealed}
            placeholder={q.answerMode === 'number' ? 'Zahl eingeben …' : q.answerMode === 'expr' ? 'Term eingeben, z. B. 3x^2 + 2' : 'Antwort eingeben …'}
            inputMode={q.answerMode === 'number' ? 'decimal' : 'text'}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && onSubmit) {
                e.preventDefault();
                e.stopPropagation();
                onSubmit();
              }
            }}
          />
          {q.answerMode === 'expr' && !revealed && (
            <div className="mathkeys">
              {MATH_KEYS.map((k) => (
                <button key={k} type="button" onClick={() => { onChange((answer ?? '') + k); inputRef.current?.focus(); }}>{k}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function isAnswered(q: Question, a: any) {
  if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
  if (q.type === 'input') return typeof a === 'string' && a.trim().length > 0;
  return typeof a === 'number';
}
