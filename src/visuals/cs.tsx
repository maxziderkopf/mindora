// Informatik-Visualisierungen: Sortieralgorithmen, binäre Suche, Stack/Queue, Code-Schritt-für-Schritt,
// Ablaufdiagramme, SQL-JOINs, Binärzahlen, Prozesszyklen.
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { CodeView, Inline } from '../components/RichText';
import { COLORS, Slider, VizFrame, useRaf } from './kit';

// ---------------- Sortieren ----------------

type SortStep = { arr: number[]; cmp: number[]; swap: boolean; sorted: number[]; line: number; note: string };

const PSEUDO: Record<string, string[]> = {
  bubble: ['für i von 0 bis n-2:', '  für j von 0 bis n-2-i:', '    wenn a[j] > a[j+1]:', '      tausche a[j] und a[j+1]'],
  selection: ['für i von 0 bis n-2:', '  min = i', '  für j von i+1 bis n-1:', '    wenn a[j] < a[min]: min = j', '  tausche a[i] und a[min]'],
  insertion: ['für i von 1 bis n-1:', '  x = a[i], j = i-1', '  solange j ≥ 0 und a[j] > x:', '    a[j+1] = a[j], j = j-1', '  a[j+1] = x'],
};

function sortSteps(algo: string, input: number[]): SortStep[] {
  const a = [...input];
  const n = a.length;
  const steps: SortStep[] = [];
  const sorted: number[] = [];
  const push = (cmp: number[], swap: boolean, line: number, note: string) => steps.push({ arr: [...a], cmp, swap, sorted: [...sorted], line, note });
  if (algo === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - 1 - i; j++) {
        push([j, j + 1], false, 3, `Vergleiche ${a[j]} und ${a[j + 1]}`);
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          push([j, j + 1], true, 4, `${a[j + 1]} > ${a[j]} → tauschen`);
        }
      }
      sorted.push(n - 1 - i);
    }
    sorted.push(0);
  } else if (algo === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let min = i;
      for (let j = i + 1; j < n; j++) {
        push([min, j], false, 4, `Ist ${a[j]} kleiner als das bisherige Minimum ${a[min]}?`);
        if (a[j] < a[min]) min = j;
      }
      [a[i], a[min]] = [a[min], a[i]];
      sorted.push(i);
      push([i, min], true, 5, `Minimum ${a[i]} an Position ${i} setzen`);
    }
    sorted.push(n - 1);
  } else {
    for (let i = 1; i < n; i++) {
      const x = a[i];
      let j = i - 1;
      push([i], false, 2, `Nimm ${x} und füge es links passend ein`);
      while (j >= 0 && a[j] > x) {
        push([j, j + 1], false, 3, `${a[j]} > ${x} → nach rechts schieben`);
        a[j + 1] = a[j];
        j--;
        push([j + 1], true, 4, 'verschoben');
      }
      a[j + 1] = x;
      push([j + 1], true, 5, `${x} an Position ${j + 1} eingefügt`);
    }
    for (let i = 0; i < n; i++) sorted.push(i);
  }
  steps.push({ arr: [...a], cmp: [], swap: false, sorted: a.map((_, i) => i), line: 0, note: 'Fertig sortiert!' });
  return steps;
}

const randArr = (n = 10) => Array.from({ length: n }, () => 5 + Math.floor(Math.random() * 95));

export function SortViz({ algorithm = 'bubble' }: { algorithm?: string }) {
  const [algo, setAlgo] = useState(algorithm);
  const [base, setBase] = useState(() => randArr());
  const steps = useMemo(() => sortSteps(algo, base), [algo, base]);
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [speed, setSpeed] = useState(3);
  const [acc, setAcc] = useState(0);
  useEffect(() => setI(0), [steps]);
  useRaf((dt) => {
    const nacc = acc + dt * speed;
    if (nacc >= 1) {
      setAcc(0);
      setI((v) => {
        if (v >= steps.length - 1) {
          setPlay(false);
          return v;
        }
        return v + 1;
      });
    } else setAcc(nacc);
  }, play);
  const st = steps[i];
  const comparisons = steps.slice(0, i + 1).filter((s) => !s.swap && s.cmp.length === 2).length;
  const swaps = steps.slice(0, i + 1).filter((s) => s.swap).length;
  const W = 600, H = 220, bw = W / st.arr.length;
  return (
    <VizFrame title="Sortieralgorithmen Schritt für Schritt">
      <div className="segmented" style={{ marginBottom: 10 }}>
        {[['bubble', 'Bubblesort'], ['selection', 'Selectionsort'], ['insertion', 'Insertionsort']].map(([k, l]) => (
          <button key={k} className={algo === k ? 'on' : ''} onClick={() => { setAlgo(k); setPlay(false); }}>{l}</button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H + 24}`}>
        {st.arr.map((v, k) => {
          const h = (v / 100) * H;
          const isCmp = st.cmp.includes(k);
          const fill = st.sorted.includes(k) ? COLORS.ok : isCmp ? (st.swap ? COLORS.red : COLORS.yellow) : COLORS.f;
          return (
            <g key={k} style={{ transition: 'all 0.2s' }}>
              <rect x={k * bw + 4} y={H - h} width={bw - 8} height={h} rx={6} fill={fill} style={{ transition: 'all 0.25s' }} />
              <text x={k * bw + bw / 2} y={H + 16} textAnchor="middle" className="vt">{v}</text>
            </g>
          );
        })}
      </svg>
      <div className="row wrap" style={{ marginTop: 8, alignItems: 'flex-start' }}>
        <div className="grow" style={{ minWidth: 220 }}>
          <pre style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.7 }}>
            {PSEUDO[algo].map((l, k) => (
              <div key={k} style={{ background: st.line === k + 1 ? 'rgba(139,108,255,0.22)' : undefined, borderRadius: 6, padding: '0 6px' }}>{l}</div>
            ))}
          </pre>
        </div>
        <div className="col" style={{ minWidth: 200 }}>
          <span className="chip" style={{ color: st.swap ? COLORS.red : COLORS.yellow }}>{st.note}</span>
          <span className="chip">Vergleiche: {comparisons}</span>
          <span className="chip">Vertauschungen/Verschiebungen: {swaps}</span>
        </div>
      </div>
      <div className="viz-buttons">
        <button className="btn sm" onClick={() => setI(Math.max(0, i - 1))}><ChevronLeft size={16} /></button>
        <button className="btn sm primary" onClick={() => setPlay(!play)}>{play ? <Pause size={16} /> : <Play size={16} />} {play ? 'Pause' : 'Abspielen'}</button>
        <button className="btn sm" onClick={() => setI(Math.min(steps.length - 1, i + 1))}><ChevronRight size={16} /></button>
        <button className="btn sm" onClick={() => { setBase(randArr()); setPlay(false); }}><Shuffle size={16} /> Neu mischen</button>
        <span className="chip">Schritt {i + 1}/{steps.length}</span>
      </div>
      <div className="viz-controls">
        <Slider label="Geschwindigkeit" value={speed} min={1} max={12} step={1} onChange={setSpeed} unit="Schritte/s" />
      </div>
    </VizFrame>
  );
}

// ---------------- Binäre Suche ----------------

export function BinarySearch() {
  const arr = useMemo(() => [2, 5, 8, 12, 16, 23, 38, 41, 56, 72, 77, 81, 90, 95, 99], []);
  const [target, setTarget] = useState(23);
  const [steps, setSteps] = useState<{ lo: number; hi: number; mid: number; note: string }[]>([]);
  const [k, setK] = useState(0);
  const run = () => {
    const out: { lo: number; hi: number; mid: number; note: string }[] = [];
    let lo = 0, hi = arr.length - 1;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (arr[mid] === target) {
        out.push({ lo, hi, mid, note: `a[${mid}] = ${arr[mid]} → gefunden!` });
        break;
      }
      if (arr[mid] < target) {
        out.push({ lo, hi, mid, note: `${arr[mid]} < ${target} → rechts weitersuchen` });
        lo = mid + 1;
      } else {
        out.push({ lo, hi, mid, note: `${arr[mid]} > ${target} → links weitersuchen` });
        hi = mid - 1;
      }
    }
    if (!out.length || arr[out[out.length - 1].mid] !== target) out.push({ lo, hi, mid: -1, note: `${target} ist nicht im Array.` });
    setSteps(out);
    setK(0);
  };
  useEffect(run, [target]);
  const st = steps[k];
  const linear = arr.indexOf(target) >= 0 ? arr.indexOf(target) + 1 : arr.length;
  return (
    <VizFrame title="Binäre Suche im sortierten Array">
      <div className="row wrap" style={{ marginBottom: 10 }}>
        <span className="muted small">Gesucht:</span>
        {[5, 23, 72, 99, 40].map((v) => (
          <button key={v} className={`chip ${target === v ? 'on' : ''}`} onClick={() => setTarget(v)}>{v}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${arr.length}, 1fr)`, gap: 4 }}>
        {arr.map((v, i) => {
          const inRange = st && i >= st.lo && i <= st.hi;
          const isMid = st?.mid === i;
          return (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{
                padding: '10px 0', borderRadius: 8, fontWeight: 750, fontSize: 13, transition: 'all 0.3s',
                background: isMid ? (v === target ? COLORS.ok : COLORS.yellow) : inRange ? 'rgba(139,108,255,0.25)' : 'rgba(255,255,255,0.04)',
                color: isMid ? '#111' : inRange ? 'var(--text)' : 'var(--muted)', border: '1px solid var(--border)',
              }}>{v}</div>
              <div className="tiny muted">{i}</div>
              <div className="tiny" style={{ color: COLORS.cyan, height: 16 }}>{st && (i === st.lo ? 'lo' : '')}{st && i === st.hi ? (i === st.lo ? '/hi' : 'hi') : ''}</div>
            </div>
          );
        })}
      </div>
      <div className="viz-readout">
        <span className="chip" style={{ color: COLORS.yellow }}>{st?.note}</span>
      </div>
      <div className="viz-buttons">
        <button className="btn sm" disabled={k === 0} onClick={() => setK(k - 1)}><ChevronLeft size={16} /> zurück</button>
        <button className="btn sm primary" disabled={k >= steps.length - 1} onClick={() => setK(k + 1)}>nächster Schritt <ChevronRight size={16} /></button>
        <span className="chip">Binär: {steps.filter((s) => s.mid >= 0).length} Vergleiche</span>
        <span className="chip">Linear: {linear} Vergleiche</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Stack & Queue ----------------

export function StackQueue({ mode: initial = 'stack' }: { mode?: 'stack' | 'queue' }) {
  const [mode, setMode] = useState<'stack' | 'queue'>(initial);
  const [items, setItems] = useState<number[]>([7, 3, 9]);
  const [log, setLog] = useState<string[]>([]);
  const [removed, setRemoved] = useState<number | null>(null);
  const add = () => {
    const v = 1 + Math.floor(Math.random() * 99);
    setItems([...items, v]);
    setLog([`${mode === 'stack' ? 'push' : 'enqueue'}(${v})`, ...log].slice(0, 6));
  };
  const take = () => {
    if (!items.length) return setLog(['Leer! Nichts zu entnehmen.', ...log].slice(0, 6));
    const v = mode === 'stack' ? items[items.length - 1] : items[0];
    setRemoved(v);
    setItems(mode === 'stack' ? items.slice(0, -1) : items.slice(1));
    setLog([`${mode === 'stack' ? 'pop()' : 'dequeue()'} → ${v}`, ...log].slice(0, 6));
  };
  return (
    <VizFrame title={mode === 'stack' ? 'Stack (Stapel) – LIFO' : 'Queue (Warteschlange) – FIFO'}>
      <div className="segmented" style={{ marginBottom: 12 }}>
        <button className={mode === 'stack' ? 'on' : ''} onClick={() => setMode('stack')}>Stack</button>
        <button className={mode === 'queue' ? 'on' : ''} onClick={() => setMode('queue')}>Queue</button>
      </div>
      <div className="row" style={{ alignItems: 'stretch', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 220, minHeight: 230, display: 'flex', flexDirection: mode === 'stack' ? 'column-reverse' : 'row', gap: 6, padding: 10, borderRadius: 14, border: '2px dashed var(--border-strong)', alignItems: mode === 'stack' ? 'stretch' : 'center', justifyContent: mode === 'stack' ? 'flex-start' : 'flex-start', overflowX: 'auto' }}>
          {items.map((v, i) => {
            const isNext = mode === 'stack' ? i === items.length - 1 : i === 0;
            return (
              <div key={`${i}-${v}`} style={{ animation: 'pop 0.3s var(--spring)', padding: mode === 'stack' ? '8px 0' : '22px 14px', textAlign: 'center', borderRadius: 10, fontWeight: 800, background: isNext ? 'var(--grad)' : 'var(--surface-3)', color: '#fff', flexShrink: 0 }}>
                {v}
                {isNext && <div className="tiny" style={{ fontWeight: 600, opacity: 0.85 }}>{mode === 'stack' ? 'oben (top)' : 'vorne (front)'}</div>}
              </div>
            );
          })}
          {!items.length && <div className="muted small" style={{ margin: 'auto' }}>leer</div>}
        </div>
        <div className="col" style={{ minWidth: 180 }}>
          <button className="btn primary" onClick={add}>{mode === 'stack' ? 'push' : 'enqueue'} (+)</button>
          <button className="btn" onClick={take}>{mode === 'stack' ? 'pop' : 'dequeue'} (−)</button>
          {removed !== null && <span className="chip warning">entnommen: {removed}</span>}
          <div className="small muted" style={{ fontFamily: 'var(--mono)' }}>
            {log.map((l, i) => <div key={i} style={{ opacity: 1 - i * 0.14 }}>{l}</div>)}
          </div>
        </div>
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>
        {mode === 'stack' ? 'Last In, First Out: Das zuletzt abgelegte Element wird zuerst entnommen – wie bei einem Tellerstapel oder dem Aufrufstapel von Funktionen.' : 'First In, First Out: Wer zuerst kommt, wird zuerst bedient – wie an der Supermarktkasse oder bei einer Druckerwarteschlange.'}
      </p>
    </VizFrame>
  );
}

// ---------------- Code Schritt für Schritt ----------------

export interface TraceStep {
  line: number;
  vars?: Record<string, string | number | boolean>;
  out?: string;
  note?: string;
}

export function CodeStepper({ lang = 'python', code = '', steps = [] as TraceStep[], title = 'Programmablauf verfolgen' }: { lang?: string; code?: string; steps?: TraceStep[]; title?: string }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [acc, setAcc] = useState(0);
  useRaf((dt) => {
    const n = acc + dt;
    if (n > 1.1) {
      setAcc(0);
      setI((v) => (v >= steps.length - 1 ? (setPlay(false), v) : v + 1));
    } else setAcc(n);
  }, play);
  const st = steps[i] ?? { line: 0 };
  const output = steps.slice(0, i + 1).map((s) => s.out).filter((x) => x !== undefined);
  const prevVars = steps[i - 1]?.vars ?? {};
  return (
    <VizFrame title={title}>
      <CodeView code={code} lang={lang} highlightLine={st.line} />
      <div className="grid two" style={{ marginTop: 10 }}>
        <div className="card flat" style={{ padding: 12 }}>
          <div className="label" style={{ marginBottom: 6 }}>Variablen</div>
          {Object.keys(st.vars ?? {}).length === 0 && <div className="muted small">–</div>}
          {Object.entries(st.vars ?? {}).map(([k, v]) => (
            <div key={k} className="row between small" style={{ fontFamily: 'var(--mono)', padding: '3px 6px', borderRadius: 6, background: prevVars[k] !== v ? 'rgba(255,204,77,0.15)' : undefined, transition: 'background 0.3s' }}>
              <span style={{ color: COLORS.cyan }}>{k}</span>
              <b>{String(v)}</b>
            </div>
          ))}
        </div>
        <div className="card flat" style={{ padding: 12, background: '#07090f' }}>
          <div className="label" style={{ marginBottom: 6 }}>Konsole</div>
          <pre style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: 13, color: '#c3e88d', whiteSpace: 'pre-wrap' }}>{output.join('\n') || ' '}</pre>
        </div>
      </div>
      {st.note && <div className="callout info" style={{ marginTop: 10 }}><div><Inline text={st.note} /></div></div>}
      <div className="viz-buttons">
        <button className="btn sm" onClick={() => { setI(0); setPlay(false); }}><RotateCcw size={16} /></button>
        <button className="btn sm" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft size={16} /></button>
        <button className="btn sm primary" onClick={() => setPlay(!play)}>{play ? <Pause size={16} /> : <Play size={16} />}</button>
        <button className="btn sm" disabled={i >= steps.length - 1} onClick={() => setI(i + 1)}>Schritt <ChevronRight size={16} /></button>
        <span className="chip">Schritt {i + 1}/{steps.length} · Zeile {st.line}</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Ablaufdiagramm ----------------

export interface FlowNode { id: string; type: 'start' | 'end' | 'process' | 'decision' | 'io'; text: string; col: number; row: number }
export interface FlowEdge { from: string; to: string; label?: string }

export function Flowchart({ nodes = [] as FlowNode[], edges = [] as FlowEdge[], path = [] as string[], title = 'Ablaufdiagramm', notes = {} as Record<string, string> }: { nodes?: FlowNode[]; edges?: FlowEdge[]; path?: string[]; title?: string; notes?: Record<string, string> }) {
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const [acc, setAcc] = useState(0);
  useRaf((dt) => {
    const n = acc + dt;
    if (n > 0.9) {
      setAcc(0);
      setK((v) => (v >= path.length - 1 ? (setPlay(false), v) : v + 1));
    } else setAcc(n);
  }, play);
  const CW = 190, RH = 74, NW = 150, NH = 44;
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...nodes.map((n) => n.row)) + 1;
  const W = Math.max(cols * CW + 20, 360), H = rows * RH + 20;
  const pos = (n: FlowNode) => ({ x: 10 + n.col * CW + CW / 2, y: 10 + n.row * RH + RH / 2 });
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const active = path[k];
  const visitedEdges = new Set(path.slice(0, k + 1).map((id, i) => (i ? `${path[i - 1]}>${id}` : '')));
  const shape = (n: FlowNode, on: boolean) => {
    const { x, y } = pos(n);
    const fill = on ? 'rgba(139,108,255,0.35)' : 'rgba(255,255,255,0.04)';
    const stroke = on ? COLORS.f : 'rgba(255,255,255,0.35)';
    if (n.type === 'start' || n.type === 'end') return <rect x={x - NW / 2} y={y - NH / 2} width={NW} height={NH} rx={NH / 2} fill={fill} stroke={stroke} strokeWidth={2} />;
    if (n.type === 'decision') return <polygon points={`${x},${y - NH / 2 - 6} ${x + NW / 2 + 6},${y} ${x},${y + NH / 2 + 6} ${x - NW / 2 - 6},${y}`} fill={fill} stroke={stroke} strokeWidth={2} />;
    if (n.type === 'io') return <polygon points={`${x - NW / 2 + 12},${y - NH / 2} ${x + NW / 2 + 6},${y - NH / 2} ${x + NW / 2 - 12},${y + NH / 2} ${x - NW / 2 - 6},${y + NH / 2}`} fill={fill} stroke={stroke} strokeWidth={2} />;
    return <rect x={x - NW / 2} y={y - NH / 2} width={NW} height={NH} rx={8} fill={fill} stroke={stroke} strokeWidth={2} />;
  };
  return (
    <VizFrame title={title}>
      <div style={{ overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: Math.min(W, 520) }}>
          <defs>
            <marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="rgba(255,255,255,0.55)" />
            </marker>
            <marker id="fa2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={COLORS.yellow} />
            </marker>
          </defs>
          {edges.map((e, i) => {
            const a = byId[e.from], b = byId[e.to];
            if (!a || !b) return null;
            const p = pos(a), q = pos(b);
            const on = visitedEdges.has(`${e.from}>${e.to}`);
            let d: string;
            if (a.col === b.col && b.row > a.row) d = `M${p.x},${p.y + NH / 2 + (a.type === 'decision' ? 6 : 0)} L${q.x},${q.y - NH / 2}`;
            else if (a.col === b.col) {
              const ox = p.x - NW / 2 - 30;
              d = `M${p.x - NW / 2},${p.y} L${ox},${p.y} L${ox},${q.y} L${q.x - NW / 2},${q.y}`;
            } else if (b.row >= a.row) d = `M${p.x + (b.col > a.col ? NW / 2 + 6 : -NW / 2 - 6)},${p.y} L${q.x},${p.y} L${q.x},${q.y - NH / 2}`;
            else d = `M${p.x},${p.y - NH / 2} L${p.x},${q.y} L${q.x + (a.col > b.col ? NW / 2 : -NW / 2)},${q.y}`;
            const lx = a.col === b.col ? p.x + 8 : (p.x + q.x) / 2;
            const ly = a.col === b.col ? (p.y + q.y) / 2 : p.y - 6;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={on ? COLORS.yellow : 'rgba(255,255,255,0.35)'} strokeWidth={on ? 2.5 : 1.5} markerEnd={`url(#${on ? 'fa2' : 'fa'})`} />
                {e.label && <text x={lx} y={ly} fontSize={11} fill={on ? COLORS.yellow : '#9aa3b8'} fontWeight={700}>{e.label}</text>}
              </g>
            );
          })}
          {nodes.map((n) => {
            const { x, y } = pos(n);
            return (
              <g key={n.id}>
                {shape(n, n.id === active)}
                <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fill="#eceef6" fontWeight={600}>{n.text}</text>
              </g>
            );
          })}
        </svg>
      </div>
      {path.length > 0 && (
        <>
          {notes[active] && <div className="chip" style={{ marginTop: 8, whiteSpace: 'normal' }}>{notes[active]}</div>}
          <div className="viz-buttons">
            <button className="btn sm" onClick={() => { setK(0); setPlay(false); }}><RotateCcw size={16} /></button>
            <button className="btn sm" disabled={k === 0} onClick={() => setK(k - 1)}><ChevronLeft size={16} /></button>
            <button className="btn sm primary" onClick={() => setPlay(!play)}>{play ? <Pause size={16} /> : <Play size={16} />} Durchlauf</button>
            <button className="btn sm" disabled={k >= path.length - 1} onClick={() => setK(k + 1)}><ChevronRight size={16} /></button>
            <span className="chip">Schritt {k + 1}/{path.length}</span>
          </div>
        </>
      )}
    </VizFrame>
  );
}

// ---------------- SQL JOIN ----------------

const STUDENTS = [
  { id: 1, name: 'Lena', klasse_id: 10 },
  { id: 2, name: 'Tom', klasse_id: 11 },
  { id: 3, name: 'Aylin', klasse_id: 10 },
  { id: 4, name: 'Jonas', klasse_id: null as number | null },
  { id: 5, name: 'Mia', klasse_id: 12 },
];
const CLASSES = [
  { id: 10, bezeichnung: '10a' },
  { id: 11, bezeichnung: '10b' },
  { id: 13, bezeichnung: '11c' },
];

export function SqlJoin() {
  const [type, setType] = useState<'INNER' | 'LEFT'>('INNER');
  const [hover, setHover] = useState<number | null>(null);
  type Row = { s: (typeof STUDENTS)[number]; k: (typeof CLASSES)[number] | null };
  const rows: Row[] = STUDENTS.flatMap((s): Row[] => {
    const k = CLASSES.find((c) => c.id === s.klasse_id);
    if (k) return [{ s, k }];
    return type === 'LEFT' ? [{ s, k: null }] : [];
  });
  const hs = hover !== null ? STUDENTS.find((s) => s.id === hover) : null;
  const tbl = (head: string[], body: (string | number | null)[][], hl: (i: number) => boolean, onHover?: (i: number | null) => void, dim?: (i: number) => boolean) => (
    <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
      <thead>
        <tr>{head.map((h) => <th key={h} style={{ textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--border-strong)', color: 'var(--muted)', fontFamily: 'var(--mono)' }}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {body.map((r, i) => (
          <tr key={i} onMouseEnter={() => onHover?.(i)} onMouseLeave={() => onHover?.(null)} onClick={() => onHover?.(i)}
            style={{ background: hl(i) ? 'rgba(255,204,77,0.15)' : undefined, opacity: dim?.(i) ? 0.4 : 1, cursor: onHover ? 'pointer' : undefined, transition: 'background 0.2s' }}>
            {r.map((c, j) => <td key={j} style={{ padding: '6px 8px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', color: c === null ? COLORS.red : undefined }}>{c === null ? 'NULL' : c}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <VizFrame title="SQL JOIN – Tabellen verknüpfen" hint="Zeile antippen">
      <div className="segmented" style={{ marginBottom: 10 }}>
        <button className={type === 'INNER' ? 'on' : ''} onClick={() => setType('INNER')}>INNER JOIN</button>
        <button className={type === 'LEFT' ? 'on' : ''} onClick={() => setType('LEFT')}>LEFT JOIN</button>
      </div>
      <CodeView lang="sql" code={`SELECT s.name, k.bezeichnung\nFROM schueler s\n${type} JOIN klasse k ON s.klasse_id = k.id;`} />
      <div className="grid two" style={{ marginTop: 10 }}>
        <div className="card flat" style={{ padding: 10 }}>
          <div className="label">schueler</div>
          {tbl(['id', 'name', 'klasse_id'], STUDENTS.map((s) => [s.id, s.name, s.klasse_id]), (i) => STUDENTS[i].id === hover, (i) => setHover(i === null ? null : STUDENTS[i].id),
            (i) => type === 'INNER' && !CLASSES.some((c) => c.id === STUDENTS[i].klasse_id))}
        </div>
        <div className="card flat" style={{ padding: 10 }}>
          <div className="label">klasse</div>
          {tbl(['id', 'bezeichnung'], CLASSES.map((c) => [c.id, c.bezeichnung]), (i) => !!hs && CLASSES[i].id === hs.klasse_id, undefined, (i) => !STUDENTS.some((s) => s.klasse_id === CLASSES[i].id))}
        </div>
      </div>
      <div className="card flat" style={{ padding: 10, marginTop: 10, borderColor: 'rgba(139,108,255,0.4)' }}>
        <div className="label">Ergebnis ({rows.length} Zeilen)</div>
        {tbl(['name', 'bezeichnung'], rows.map((r) => [r.s.name, r.k?.bezeichnung ?? null]), (i) => rows[i].s.id === hover, (i) => setHover(i === null ? null : rows[i].s.id))}
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>
        {type === 'INNER'
          ? 'INNER JOIN liefert nur Zeilen, für die es in beiden Tabellen einen passenden Partner gibt. Jonas (keine Klasse) und Mia (Klasse 12 existiert nicht) fallen weg.'
          : 'LEFT JOIN behält alle Zeilen der linken Tabelle. Fehlt ein Partner, stehen in den rechten Spalten NULL-Werte.'}
      </p>
    </VizFrame>
  );
}

// ---------------- Binärzahlen ----------------

export function BinaryBits({ bits = 8 }: { bits?: number }) {
  const [v, setV] = useState(42);
  const [target, setTarget] = useState<number | null>(null);
  const max = 2 ** bits - 1;
  const toggle = (i: number) => setV(v ^ (1 << i));
  return (
    <VizFrame title="Binärzahlen: Bits umschalten" hint="Bits antippen">
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${bits}, 1fr)`, gap: 6 }}>
        {Array.from({ length: bits }, (_, k) => bits - 1 - k).map((i) => {
          const on = (v >> i) & 1;
          return (
            <button key={i} onClick={() => toggle(i)} style={{
              padding: '14px 0', borderRadius: 12, border: '2px solid', borderColor: on ? COLORS.f : 'var(--border-strong)', cursor: 'pointer',
              background: on ? 'rgba(139,108,255,0.3)' : 'var(--surface)', color: 'var(--text)', fontWeight: 800, fontSize: 22, fontFamily: 'var(--mono)', transition: 'all 0.15s',
            }}>
              {on}
              <div className="tiny muted" style={{ fontFamily: 'var(--font)', fontWeight: 600 }}>{2 ** i}</div>
            </button>
          );
        })}
      </div>
      <div className="viz-readout">
        <span className="chip" style={{ color: COLORS.f }}>Dezimal: {v}</span>
        <span className="chip">Hex: 0x{v.toString(16).toUpperCase().padStart(2, '0')}</span>
        <span className="chip">= {Array.from({ length: bits }, (_, k) => bits - 1 - k).filter((i) => (v >> i) & 1).map((i) => 2 ** i).join(' + ') || '0'}</span>
      </div>
      <div className="viz-readout">
        <button className="chip" onClick={() => setTarget(1 + Math.floor(Math.random() * max))}>🎯 Zielzahl-Challenge</button>
        <button className="chip" onClick={() => setV(0)}>alle 0</button>
        {target !== null && (
          <span className={`chip ${v === target ? 'success' : 'warning'}`}>
            {v === target ? `Geschafft! ${target} = ${target.toString(2).padStart(bits, '0')}` : `Stelle ${target} binär ein`}
          </span>
        )}
      </div>
    </VizFrame>
  );
}

// ---------------- Prozesszyklus (z. B. Scrum) ----------------

export function Cycle({ items = [] as { title: string; text: string }[], title = 'Ablauf', center = '' }: { items?: { title: string; text: string }[]; title?: string; center?: string }) {
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const [acc, setAcc] = useState(0);
  useRaf((dt) => {
    const n = acc + dt;
    if (n > 2.2) {
      setAcc(0);
      setK((v) => (v + 1) % items.length);
    } else setAcc(n);
  }, play);
  const cx = 200, cy = 170, R = 125;
  return (
    <VizFrame title={title} hint="Station antippen">
      <div className="row wrap" style={{ alignItems: 'center' }}>
        <svg viewBox="0 0 400 340" style={{ flex: '1 1 300px', maxWidth: 440 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={14} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="url(#cyc)" strokeWidth={4} strokeDasharray={`${(2 * Math.PI * R * (k + 1)) / items.length} 2000`} transform={`rotate(-90 ${cx} ${cy})`} style={{ transition: 'stroke-dasharray 0.5s' }} />
          <defs>
            <linearGradient id="cyc"><stop offset="0" stopColor="#8b6cff" /><stop offset="1" stopColor="#4f8cff" /></linearGradient>
          </defs>
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#eceef6" fontWeight={800} fontSize={15}>{center}</text>
          {items.map((it, i) => {
            const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
            const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
            const on = i === k;
            return (
              <g key={i} onClick={() => { setK(i); setPlay(false); }} style={{ cursor: 'pointer' }}>
                <circle cx={x} cy={y} r={on ? 30 : 24} fill={on ? '#8b6cff' : '#1a1f2e'} stroke={on ? '#fff' : 'rgba(255,255,255,0.3)'} strokeWidth={2} style={{ transition: 'all 0.3s' }} />
                <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontWeight={800} fontSize={14}>{i + 1}</text>
                <text x={x} y={y + (y > cy ? 46 : -36)} textAnchor="middle" fill={on ? '#fff' : '#9aa3b8'} fontSize={12} fontWeight={700}>{it.title}</text>
              </g>
            );
          })}
        </svg>
        <div className="grow" style={{ minWidth: 220 }}>
          <div className="chip on" style={{ marginBottom: 8 }}>{k + 1}. {items[k]?.title}</div>
          <p className="small" style={{ color: 'var(--text-2)' }}><Inline text={items[k]?.text ?? ''} /></p>
          <div className="viz-buttons">
            <button className="btn sm" onClick={() => setK((k - 1 + items.length) % items.length)}><ChevronLeft size={16} /></button>
            <button className="btn sm primary" onClick={() => setPlay(!play)}>{play ? <Pause size={16} /> : <Play size={16} />}</button>
            <button className="btn sm" onClick={() => setK((k + 1) % items.length)}><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </VizFrame>
  );
}
