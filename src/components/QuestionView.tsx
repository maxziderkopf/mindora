// Darstellung einer Frage (Quiz und Prüfung). Antworten werden mit Original-Indizes gespeichert,
// die Reihenfolge der Optionen kann gemischt werden.
import { useEffect, useMemo, useRef } from 'react';
import { Check, Volume2, X } from 'lucide-react';
import type { Question } from '../lib/types';
import { CodeView, Inline, RichText, highlight } from './RichText';
import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';

const KEYS = 'ABCDEFGHIJKL';
const MATH_KEYS = ['x', '^', '(', ')', '/', '*', 'sqrt(', 'π', 'e', 'ln(', 'sin(', 'cos('];

/** order: Reihenfolge, in der die Antworten auf dem Bildschirm stehen, damit die Buchstaben zusammenpassen. */
export function readQuestion(q: Question, order: number[]) {
  const opts = q.type === 'single' || q.type === 'multi' ? order.map((real, pos) => `${KEYS[pos]}: ${toSpeech(q.options?.[real] ?? '')}`).join('. ') : '';
  tts.speakOnce(`${toSpeech(q.prompt)}. ${opts}`);
}

export function QuestionView({
  q, answer, onChange, revealed, order, onSubmit, onWeissNicht, verdict,
}: {
  q: Question; answer: any; onChange: (a: any) => void; revealed: boolean; order?: number[]; onSubmit?: () => void;
  /** Knopf „Weiß ich nicht“ unter dem Tippfeld */
  onWeissNicht?: () => void; verdict?: boolean | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const idx = order ?? (q.options ?? []).map((_, i) => i);
  const correct = new Set(q.correct ?? []);

  useEffect(() => {
    if (revealed) inputRef.current?.blur(); // schließt die Handy-Tastatur, damit sie die Lösung nicht verdeckt
    else if (q.type === 'input') setTimeout(() => inputRef.current?.focus(), 80);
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
        <span className="chip tiny">{TYPE_LABEL[q.type]}</span>
        <span className="chip tiny">{['', '● leicht', '●● mittel', '●●● schwer'][q.difficulty]}</span>
        {q.generated && <span className="chip tiny warning">erzeugt</span>}
        <button className="iconbtn sm" style={{ marginLeft: 'auto' }} aria-label="Frage vorlesen" onClick={() => readQuestion(q, idx)}>
          <Volume2 size={16} />
        </button>
      </div>
      <div className="q-prompt">
        <RichText text={q.prompt} />
      </div>
      {q.code && (
        <div style={{ margin: '-6px 0 18px' }}>
          <CodeView code={q.code} lang={q.lang ?? 'cpp'} />
        </div>
      )}
      {q.type === 'line' && <LinePicker q={q} answer={answer} onChange={onChange} revealed={revealed} />}
      {q.type === 'order' && <LineOrder q={q} answer={answer} onChange={onChange} revealed={revealed} verdict={verdict ?? null} />}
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
            className={`input answer-input ${!revealed || verdict == null ? '' : verdict ? 'ok' : 'bad'}`}
            value={answer ?? ''}
            disabled={revealed}
            placeholder={revealed ? '' : q.answerMode === 'number' ? 'Zahl eingeben …' : q.answerMode === 'expr' ? 'Term eingeben, z. B. 3x^2 + 2' : 'Antwort eingeben …'}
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
          {onWeissNicht && !revealed && (
            <button type="button" className="btn block weissnicht" onClick={onWeissNicht} onKeyDown={(e) => e.stopPropagation()}>Weiß ich nicht</button>
          )}
        </div>
      )}
    </div>
  );
}

export function isAnswered(q: Question, a: any) {
  if (q.type === 'multi') return Array.isArray(a) && a.length > 0;
  if (q.type === 'order') return Array.isArray(a) && a.length === (q.lines ?? []).length;
  if (q.type === 'input') return typeof a === 'string' && a.trim().length > 0;
  return typeof a === 'number';
}

const TYPE_LABEL: Record<Question['type'], string> = {
  single: 'Eine Antwort',
  multi: 'Mehrere Antworten möglich',
  truefalse: 'Richtig oder falsch?',
  input: 'Antwort eingeben',
  line: 'Zeile antippen',
  order: 'In die richtige Reihenfolge bringen',
};

/** Ohne Angabe ist es Code (eigene Fragen von früher), in den Themen ist normaler Text die Regel. */
function Zeile({ text, lang }: { text: string; lang: string }) {
  return <span className="grow">{lang === 'text' ? <Inline text={text} /> : highlight(text, lang)}</span>;
}

/** Code anzeigen, eine Zeile antippen (z. B. die fehlerhafte). */
function LinePicker({ q, answer, onChange, revealed }: { q: Question; answer: any; onChange: (a: any) => void; revealed: boolean }) {
  const right = (q.correct ?? [])[0];
  const lang = q.lang ?? 'cpp';
  return (
    <div className={`codepick ${lang === 'text' ? 'text' : ''}`}>
      {(q.lines ?? []).map((l, i) => {
        const cls = revealed ? (i === right ? 'correct' : i === answer ? 'wrong' : '') : i === answer ? 'selected' : '';
        return (
          <button key={i} className={`codeline ${cls}`} disabled={revealed} onClick={() => onChange(i)}>
            <span className="ln-no">{i + 1}</span>
            <Zeile text={l} lang={lang} />
          </button>
        );
      })}
    </div>
  );
}

/** Zeilen durch Antippen in die richtige Reihenfolge bringen. Antwort = Liste der Original-Indizes. */
function LineOrder({ q, answer, onChange, revealed, verdict }: { q: Question; answer: any; onChange: (a: any) => void; revealed: boolean; verdict: boolean | null }) {
  const lines = q.lines ?? [];
  const lang = q.lang ?? 'cpp';
  const istText = lang === 'text';
  const pool = useMemo(() => {
    const idx = lines.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    // nie zufällig schon richtig vorgeben
    if (idx.every((v, k) => v === k) && idx.length > 1) [idx[0], idx[1]] = [idx[1], idx[0]];
    return idx;
  }, [q.id]);
  const chosen: number[] = Array.isArray(answer) ? answer : [];
  const rest = pool.filter((i) => !chosen.includes(i));
  return (
    <div className="stack">
      <div>
        <div className="label" style={{ marginBottom: 6 }}>{istText ? 'Deine Reihenfolge' : 'Dein Programm'} {chosen.length}/{lines.length}</div>
        <div className={`codepick order ${istText ? 'text' : ''} ${revealed ? (verdict ? 'ok' : 'bad') : ''}`}>
          {chosen.length === 0 && <div className="muted small" style={{ padding: 12 }}>Tippe unten alles in der richtigen Reihenfolge an.</div>}
          {chosen.map((li, k) => (
            <button key={li} className="codeline" disabled={revealed} onClick={() => onChange(chosen.filter((x) => x !== li))} title="Wieder entfernen">
              <span className="ln-no">{k + 1}</span>
              <Zeile text={lines[li]} lang={lang} />
            </button>
          ))}
        </div>
      </div>
      {!revealed && rest.length > 0 && (
        <div>
          <div className="label" style={{ marginBottom: 6 }}>Noch übrig</div>
          <div className={`codepick ${istText ? 'text' : ''}`}>
            {rest.map((li) => (
              <button key={li} className="codeline pool" onClick={() => onChange([...chosen, li])}>
                <Zeile text={lines[li].trim()} lang={lang} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
