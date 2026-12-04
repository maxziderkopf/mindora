// Mathematik-Visualisierungen: Funktionsplotter mit Tangente und Kurvendiskussion, Riemann-Summen,
// Einheitskreis, Vektoraddition, Matrix-Abbildungen, Würfelsimulation, Baumdiagramm.
import { useMemo, useRef, useState, type ReactElement } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { compile, derivative, findRoots, fmt, integrate, tryCompile } from '../lib/mathExpr';
import { Arrow, Axes, COLORS, Slider, VizFrame, fnPath, makeScale, svgPoint, useDrag, useRaf } from './kit';

type ParamDef = { min: number; max: number; step?: number; value: number; label?: string };

// ---------------- Funktionsplotter ----------------

export function FunctionPlot({ fn = 'x^2', params = {}, xmin = -5, xmax = 5, ymin = -5, ymax = 5, tangent = false, x0 = 1, derivative: showDerivative = false, analysis = false, editable = true }: {
  fn?: string; params?: Record<string, ParamDef>; xmin?: number; xmax?: number; ymin?: number; ymax?: number; tangent?: boolean; x0?: number; derivative?: boolean; analysis?: boolean; editable?: boolean;
}) {
  const [src, setSrc] = useState(fn);
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(Object.entries(params).map(([k, p]) => [k, p.value])));
  const [px, setPx] = useState(x0);
  const [showD, setShowD] = useState(showDerivative);
  const [showA, setShowA] = useState(analysis);
  const [showT, setShowT] = useState(tangent);
  const svgRef = useRef<SVGSVGElement>(null);
  const s = makeScale(xmin, xmax, ymin, ymax);
  const compiled = useMemo(() => tryCompile(src), [src]);
  const f = useMemo(() => (x: number) => (compiled ? compiled.fn({ ...vals, x }) : NaN), [compiled, vals]);
  const df = (x: number) => derivative(f, x);
  const ddf = (x: number) => derivative(df, x, 1e-3);
  const drag = useDrag(svgRef, (p) => setPx(Math.max(xmin, Math.min(xmax, +s.ix(p.x).toFixed(2)))));

  const points = useMemo(() => {
    if (!showA || !compiled) return [];
    const out: { x: number; y: number; kind: string; color: string }[] = [];
    try {
      for (const r of findRoots(f, xmin, xmax)) out.push({ x: r, y: 0, kind: 'Nullstelle', color: COLORS.cyan });
      for (const r of findRoots(df, xmin, xmax)) {
        const c = ddf(r);
        if (Math.abs(c) < 1e-4) continue;
        out.push({ x: r, y: f(r), kind: c < 0 ? 'Hochpunkt' : 'Tiefpunkt', color: c < 0 ? COLORS.red : COLORS.ok });
      }
      for (const r of findRoots(ddf, xmin, xmax)) {
        if (Math.sign(ddf(r - 0.05)) !== Math.sign(ddf(r + 0.05))) out.push({ x: r, y: f(r), kind: 'Wendepunkt', color: COLORS.yellow });
      }
    } catch {
      /* ignorieren */
    }
    return out.filter((p) => Number.isFinite(p.y));
  }, [showA, compiled, f, xmin, xmax]);

  const y0v = f(px);
  const m = df(px);
  return (
    <VizFrame title="Funktionsplotter" hint={showT ? 'Punkt ziehen' : undefined}>
      {editable && (
        <div className="row" style={{ marginBottom: 10 }}>
          <span className="bold" style={{ fontFamily: 'var(--mono)', whiteSpace: 'nowrap' }}>f(x) =</span>
          <input className="input" style={{ fontFamily: 'var(--mono)', padding: '8px 12px' }} value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Funktionsterm" />
        </div>
      )}
      {!compiled && <div className="chip error" style={{ marginBottom: 8 }}>Term nicht lesbar – Beispiel: 0.5x^3 - 2x</div>}
      <svg ref={svgRef} viewBox={`0 0 ${s.W} ${s.H}`} {...(showT ? drag : {})}>
        <Axes s={s} />
        {showD && compiled && <path d={fnPath(df, s)} fill="none" stroke={COLORS.d} strokeWidth={2} strokeDasharray="6 5" />}
        {compiled && <path d={fnPath(f, s)} fill="none" stroke={COLORS.f} strokeWidth={3} />}
        {showT && compiled && Number.isFinite(y0v) && (
          <g>
            <line x1={s.sx(xmin)} y1={s.sy(y0v + m * (xmin - px))} x2={s.sx(xmax)} y2={s.sy(y0v + m * (xmax - px))} stroke={COLORS.g} strokeWidth={2} />
            <line x1={s.sx(px)} y1={s.sy(y0v)} x2={s.sx(px + 1)} y2={s.sy(y0v)} stroke={COLORS.yellow} strokeDasharray="4 3" strokeWidth={1.5} />
            <line x1={s.sx(px + 1)} y1={s.sy(y0v)} x2={s.sx(px + 1)} y2={s.sy(y0v + m)} stroke={COLORS.yellow} strokeDasharray="4 3" strokeWidth={1.5} />
            <text x={s.sx(px + 1) + 5} y={(s.sy(y0v) + s.sy(y0v + m)) / 2} fill={COLORS.yellow} fontSize={12}>m = {fmt(m)}</text>
            <circle cx={s.sx(px)} cy={s.sy(y0v)} r={9} fill={COLORS.g} stroke="#fff" strokeWidth={2.5} style={{ cursor: 'grab' }} />
          </g>
        )}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={s.sx(p.x)} cy={s.sy(p.y)} r={6} fill={p.color} stroke="#0c0f19" strokeWidth={2} />
            <text x={s.sx(p.x) + 8} y={s.sy(p.y) - 8} fill={p.color} fontSize={11} fontWeight={700}>
              {p.kind[0]}({fmt(p.x)}|{fmt(p.y)})
            </text>
          </g>
        ))}
      </svg>
      {Object.keys(params).length > 0 && (
        <div className="viz-controls">
          {Object.entries(params).map(([k, p]) => (
            <Slider key={k} label={p.label ?? `Parameter ${k}`} value={vals[k]} min={p.min} max={p.max} step={p.step ?? 0.1} onChange={(v) => setVals({ ...vals, [k]: v })} />
          ))}
        </div>
      )}
      {showT && (
        <div className="viz-controls">
          <Slider label="Stelle x₀" value={px} min={xmin} max={xmax} step={0.05} onChange={setPx} digits={2} />
        </div>
      )}
      <div className="viz-readout">
        <button className={`chip ${showT ? 'on' : ''}`} onClick={() => setShowT(!showT)}>Tangente</button>
        <button className={`chip ${showD ? 'on' : ''}`} onClick={() => setShowD(!showD)} style={{ color: showD ? COLORS.d : undefined }}>Ableitung f′</button>
        <button className={`chip ${showA ? 'on' : ''}`} onClick={() => setShowA(!showA)}>Besondere Punkte</button>
        {showT && Number.isFinite(y0v) && (
          <>
            <span className="chip">f({fmt(px)}) = {fmt(y0v)}</span>
            <span className="chip" style={{ color: COLORS.g }}>f′({fmt(px)}) = {fmt(m)}</span>
          </>
        )}
      </div>
      {showA && points.length > 0 && (
        <div className="viz-readout">
          {points.map((p, i) => (
            <span key={i} className="chip" style={{ color: p.color }}>
              {p.kind}: ({fmt(p.x)} | {fmt(p.y)})
            </span>
          ))}
        </div>
      )}
    </VizFrame>
  );
}

// ---------------- Riemann-Summen ----------------

export function Riemann({ fn = '0.5x^2 + 1', a = 0, b = 3, xmin = -0.5, xmax = 4, ymin = -0.5, ymax = 6 }: { fn?: string; a?: number; b?: number; xmin?: number; xmax?: number; ymin?: number; ymax?: number }) {
  const [n, setN] = useState(4);
  const [mode, setMode] = useState<'links' | 'mitte' | 'rechts'>('links');
  const [lo, setLo] = useState(a);
  const [hi, setHi] = useState(b);
  const [anim, setAnim] = useState(false);
  const acc = useRef(0);
  const s = makeScale(xmin, xmax, ymin, ymax);
  const f = useMemo(() => {
    const c = compile(fn);
    return (x: number) => c.fn({ x });
  }, [fn]);
  useRaf((dt) => {
    acc.current += dt;
    if (acc.current > 0.35) {
      acc.current = 0;
      setN((v) => {
        if (v >= 60) {
          setAnim(false);
          return v;
        }
        return v < 10 ? v + 1 : v + 5;
      });
    }
  }, anim);
  const w = (hi - lo) / n;
  let sum = 0;
  const rects = Array.from({ length: n }, (_, i) => {
    const x = lo + i * w;
    const xs = mode === 'links' ? x : mode === 'rechts' ? x + w : x + w / 2;
    const h = f(xs);
    sum += h * w;
    return { x, h };
  });
  const exact = integrate(f, lo, hi);
  return (
    <VizFrame title="Fläche unter dem Graphen – Riemann-Summe">
      <svg viewBox={`0 0 ${s.W} ${s.H}`}>
        <Axes s={s} />
        {rects.map((r, i) => (
          <rect key={i} x={s.sx(r.x)} y={Math.min(s.sy(r.h), s.sy(0))} width={Math.max(0.5, s.sx(r.x + w) - s.sx(r.x))} height={Math.abs(s.sy(0) - s.sy(r.h))}
            fill={r.h >= 0 ? 'rgba(79,140,255,0.28)' : 'rgba(255,92,122,0.28)'} stroke="rgba(79,140,255,0.8)" strokeWidth={n > 30 ? 0.5 : 1.2} />
        ))}
        <path d={fnPath(f, s)} fill="none" stroke={COLORS.f} strokeWidth={3} />
        <line x1={s.sx(lo)} x2={s.sx(lo)} y1={s.sy(ymin)} y2={s.sy(ymax)} stroke={COLORS.yellow} strokeDasharray="4 4" />
        <line x1={s.sx(hi)} x2={s.sx(hi)} y1={s.sy(ymin)} y2={s.sy(ymax)} stroke={COLORS.yellow} strokeDasharray="4 4" />
        <text x={s.sx(lo)} y={s.sy(ymin) + 2} fill={COLORS.yellow} fontSize={12} textAnchor="middle">a</text>
        <text x={s.sx(hi)} y={s.sy(ymin) + 2} fill={COLORS.yellow} fontSize={12} textAnchor="middle">b</text>
      </svg>
      <div className="viz-controls">
        <Slider label="Anzahl Rechtecke n" value={n} min={1} max={60} step={1} onChange={setN} />
        <Slider label="untere Grenze a" value={lo} min={xmin} max={hi - 0.1} step={0.1} onChange={setLo} />
        <Slider label="obere Grenze b" value={hi} min={lo + 0.1} max={xmax} step={0.1} onChange={setHi} />
      </div>
      <div className="viz-readout">
        {(['links', 'mitte', 'rechts'] as const).map((m) => (
          <button key={m} className={`chip ${mode === m ? 'on' : ''}`} onClick={() => setMode(m)}>
            {m === 'links' ? 'Untersumme (links)' : m === 'mitte' ? 'Mittelpunkt' : 'Obersumme (rechts)'}
          </button>
        ))}
        <button className="chip" onClick={() => { setN(1); setAnim(true); }}>
          <Play size={13} /> n wachsen lassen
        </button>
      </div>
      <div className="viz-readout">
        <span className="chip" style={{ color: COLORS.g }}>Summe ≈ {fmt(sum, 3)}</span>
        <span className="chip" style={{ color: COLORS.f }}>Integral = {fmt(exact, 3)}</span>
        <span className="chip">Abweichung {fmt(Math.abs(sum - exact), 3)}</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Einheitskreis ----------------

export function UnitCircle() {
  const [deg, setDeg] = useState(40);
  const [play, setPlay] = useState(false);
  useRaf((dt) => setDeg((d) => (d + dt * 40) % 360), play);
  const rad = (deg * Math.PI) / 180;
  const cx = 150, cy = 170, R = 110;
  const px = cx + R * Math.cos(rad), py = cy - R * Math.sin(rad);
  const gx0 = 300, gw = 280;
  const gx = (a: number) => gx0 + (a / 360) * gw;
  let wave = '';
  for (let a = 0; a <= 360; a += 3) wave += `${a ? 'L' : 'M'}${gx(a)},${cy - R * Math.sin((a * Math.PI) / 180)}`;
  let cwave = '';
  for (let a = 0; a <= 360; a += 3) cwave += `${a ? 'L' : 'M'}${gx(a)},${cy - R * Math.cos((a * Math.PI) / 180)}`;
  return (
    <VizFrame title="Einheitskreis: Sinus und Kosinus">
      <svg viewBox="0 0 600 340">
        <line x1={cx - R - 20} x2={cx + R + 20} y1={cy} y2={cy} stroke="rgba(255,255,255,0.25)" />
        <line x1={cx} x2={cx} y1={cy - R - 20} y2={cy + R + 20} stroke="rgba(255,255,255,0.25)" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1.5} />
        <path d={`M${cx + 28},${cy} A28,28 0 ${deg > 180 ? 1 : 0},0 ${cx + 28 * Math.cos(rad)},${cy - 28 * Math.sin(rad)}`} fill="none" stroke={COLORS.yellow} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#fff" strokeWidth={2} />
        <line x1={px} y1={py} x2={px} y2={cy} stroke={COLORS.f} strokeWidth={4} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke={COLORS.g} strokeWidth={4} strokeLinecap="round" />
        <circle cx={px} cy={py} r={7} fill="#fff" />
        <text x={px + 10} y={py - 8} className="vt">P(cos α | sin α)</text>
        <line x1={gx0} x2={gx0 + gw} y1={cy} y2={cy} stroke="rgba(255,255,255,0.25)" />
        <path d={cwave} fill="none" stroke={COLORS.g} strokeWidth={1.5} opacity={0.45} />
        <path d={wave} fill="none" stroke={COLORS.f} strokeWidth={2.5} />
        <line x1={px} y1={py} x2={gx(deg)} y2={py} stroke={COLORS.f} strokeDasharray="4 4" opacity={0.7} />
        <circle cx={gx(deg)} cy={py} r={6} fill={COLORS.f} />
        {[90, 180, 270, 360].map((a) => (
          <text key={a} x={gx(a)} y={cy + 16} className="axis-label" textAnchor="middle">{a}°</text>
        ))}
        <text x={gx0 + gw - 10} y={40} fill={COLORS.f} fontSize={12} textAnchor="end">sin α</text>
        <text x={gx0 + gw - 10} y={58} fill={COLORS.g} fontSize={12} textAnchor="end">cos α</text>
      </svg>
      <div className="viz-controls">
        <Slider label="Winkel α" value={Math.round(deg)} min={0} max={360} step={1} unit="°" onChange={setDeg} />
      </div>
      <div className="viz-readout">
        <button className="chip" onClick={() => setPlay(!play)}>{play ? <Pause size={13} /> : <Play size={13} />} {play ? 'Anhalten' : 'Drehen'}</button>
        <span className="chip" style={{ color: COLORS.f }}>sin α = {fmt(Math.sin(rad), 3)}</span>
        <span className="chip" style={{ color: COLORS.g }}>cos α = {fmt(Math.cos(rad), 3)}</span>
        <span className="chip">tan α = {Math.abs(Math.cos(rad)) < 1e-3 ? 'nicht definiert' : fmt(Math.tan(rad), 3)}</span>
        <span className="chip">Bogenmaß = {fmt(rad, 3)}</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Vektoraddition ----------------

export function VectorAdd({ a = [3, 1], b = [1, 2.5] }: { a?: number[]; b?: number[] }) {
  const [va, setVa] = useState<[number, number]>([a[0], a[1]]);
  const [vb, setVb] = useState<[number, number]>([b[0], b[1]]);
  const [which, setWhich] = useState<'a' | 'b' | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const s = makeScale(-2, 7, -2, 5, 600, 380);
  const onMove = (e: React.PointerEvent) => {
    if (!which || !svgRef.current) return;
    const p = svgPoint(svgRef.current, e);
    const v: [number, number] = [Math.round(s.ix(p.x) * 2) / 2, Math.round(s.iy(p.y) * 2) / 2];
    which === 'a' ? setVa(v) : setVb(v);
  };
  const sum = [va[0] + vb[0], va[1] + vb[1]];
  const dot = va[0] * vb[0] + va[1] * vb[1];
  const la = Math.hypot(...va), lb = Math.hypot(...vb);
  const angle = la && lb ? (Math.acos(Math.max(-1, Math.min(1, dot / (la * lb)))) * 180) / Math.PI : 0;
  return (
    <VizFrame title="Vektoren addieren" hint="Pfeilspitzen ziehen">
      <svg ref={svgRef} viewBox={`0 0 ${s.W} ${s.H}`} onPointerMove={onMove} onPointerUp={() => setWhich(null)} onPointerLeave={() => setWhich(null)}>
        <Axes s={s} />
        <polygon points={`${s.sx(0)},${s.sy(0)} ${s.sx(va[0])},${s.sy(va[1])} ${s.sx(sum[0])},${s.sy(sum[1])} ${s.sx(vb[0])},${s.sy(vb[1])}`} fill="rgba(139,108,255,0.08)" />
        <Arrow x1={s.sx(va[0])} y1={s.sy(va[1])} x2={s.sx(sum[0])} y2={s.sy(sum[1])} color={COLORS.g} width={2} dashed />
        <Arrow x1={s.sx(vb[0])} y1={s.sy(vb[1])} x2={s.sx(sum[0])} y2={s.sy(sum[1])} color={COLORS.f} width={2} dashed />
        <Arrow x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(sum[0])} y2={s.sy(sum[1])} color={COLORS.yellow} width={4} label="a + b" />
        <Arrow x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(va[0])} y2={s.sy(va[1])} color={COLORS.f} label="a" />
        <Arrow x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(vb[0])} y2={s.sy(vb[1])} color={COLORS.g} label="b" />
        <circle cx={s.sx(va[0])} cy={s.sy(va[1])} r={14} fill="transparent" style={{ cursor: 'grab' }} onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); setWhich('a'); }} />
        <circle cx={s.sx(vb[0])} cy={s.sy(vb[1])} r={14} fill="transparent" style={{ cursor: 'grab' }} onPointerDown={(e) => { (e.target as Element).setPointerCapture(e.pointerId); setWhich('b'); }} />
      </svg>
      <div className="viz-readout">
        <span className="chip" style={{ color: COLORS.f }}>a = ({fmt(va[0])} | {fmt(va[1])})</span>
        <span className="chip" style={{ color: COLORS.g }}>b = ({fmt(vb[0])} | {fmt(vb[1])})</span>
        <span className="chip" style={{ color: COLORS.yellow }}>a + b = ({fmt(sum[0])} | {fmt(sum[1])})</span>
        <span className="chip">|a + b| = {fmt(Math.hypot(sum[0], sum[1]))}</span>
        <span className="chip">a · b = {fmt(dot)}</span>
        <span className="chip">Winkel = {fmt(angle, 1)}°</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Matrix als Abbildung ----------------

const PRESETS: Record<string, [number, number, number, number]> = {
  Einheitsmatrix: [1, 0, 0, 1],
  'Drehung 90°': [0, -1, 1, 0],
  'Spiegelung an x-Achse': [1, 0, 0, -1],
  Scherung: [1, 1, 0, 1],
  'Streckung ×2': [2, 0, 0, 2],
  Projektion: [1, 0, 0, 0],
};

export function MatrixTransform() {
  const [m, setM] = useState<[number, number, number, number]>([1, 1, 0, 1]);
  const [t, setT] = useState(1);
  const s = makeScale(-4, 4, -3, 3, 600, 400);
  const [a, b, c, d] = m.map((v, i) => (i === 0 || i === 3 ? 1 + (v - 1) * t : v * t));
  const T = (x: number, y: number): [number, number] => [a * x + b * y, c * x + d * y];
  const lines: ReactElement[] = [];
  for (let k = -6; k <= 6; k++) {
    const [x1, y1] = T(k, -6), [x2, y2] = T(k, 6);
    const [x3, y3] = T(-6, k), [x4, y4] = T(6, k);
    lines.push(<line key={'v' + k} x1={s.sx(x1)} y1={s.sy(y1)} x2={s.sx(x2)} y2={s.sy(y2)} stroke="rgba(139,108,255,0.25)" />);
    lines.push(<line key={'h' + k} x1={s.sx(x3)} y1={s.sy(y3)} x2={s.sx(x4)} y2={s.sy(y4)} stroke="rgba(79,140,255,0.25)" />);
  }
  const sq = [T(0, 0), T(1, 0), T(1, 1), T(0, 1)];
  const det = a * d - b * c;
  return (
    <VizFrame title="Matrix als lineare Abbildung">
      <svg viewBox={`0 0 ${s.W} ${s.H}`}>
        <Axes s={s} labels={false} />
        {lines}
        <polygon points={sq.map(([x, y]) => `${s.sx(x)},${s.sy(y)}`).join(' ')} fill="rgba(255,204,77,0.25)" stroke={COLORS.yellow} strokeWidth={2} />
        <Arrow x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(a)} y2={s.sy(c)} color={COLORS.ok} label="e₁'" />
        <Arrow x1={s.sx(0)} y1={s.sy(0)} x2={s.sx(b)} y2={s.sy(d)} color={COLORS.red} label="e₂'" />
      </svg>
      <div className="viz-controls">
        <Slider label="a (oben links)" value={m[0]} min={-2} max={2} step={0.1} onChange={(v) => setM([v, m[1], m[2], m[3]])} />
        <Slider label="b (oben rechts)" value={m[1]} min={-2} max={2} step={0.1} onChange={(v) => setM([m[0], v, m[2], m[3]])} />
        <Slider label="c (unten links)" value={m[2]} min={-2} max={2} step={0.1} onChange={(v) => setM([m[0], m[1], v, m[3]])} />
        <Slider label="d (unten rechts)" value={m[3]} min={-2} max={2} step={0.1} onChange={(v) => setM([m[0], m[1], m[2], v])} />
        <Slider label="Übergang von E zur Matrix" value={t} min={0} max={1} step={0.01} onChange={setT} digits={2} />
      </div>
      <div className="viz-readout">
        {Object.entries(PRESETS).map(([k, v]) => (
          <button key={k} className="chip" onClick={() => { setM(v); setT(1); }}>{k}</button>
        ))}
      </div>
      <div className="viz-readout">
        <span className="chip">A = ({fmt(a)} {fmt(b)} ; {fmt(c)} {fmt(d)})</span>
        <span className="chip" style={{ color: COLORS.yellow }}>det A = {fmt(det)} → Fläche ×{fmt(Math.abs(det))}</span>
        {Math.abs(det) < 1e-9 && <span className="chip error">nicht umkehrbar</span>}
      </div>
    </VizFrame>
  );
}

// ---------------- Würfelsimulation (Gesetz der großen Zahlen) ----------------

export function DiceSim({ dice = 1 }: { dice?: number }) {
  const [n, setN] = useState<1 | 2>(dice === 2 ? 2 : 1);
  const [counts, setCounts] = useState<number[]>(() => new Array(13).fill(0));
  const [last, setLast] = useState<number[]>([]);
  const [auto, setAuto] = useState(false);
  const total = counts.reduce((a, b) => a + b, 0);
  const outcomes = n === 1 ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const theory = (k: number) => (n === 1 ? 1 / 6 : (6 - Math.abs(7 - k)) / 36);
  const roll = (times: number) => {
    const c = [...counts];
    let l: number[] = [];
    for (let i = 0; i < times; i++) {
      l = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6));
      c[l.reduce((a, b) => a + b, 0)]++;
    }
    setCounts(c);
    setLast(l);
  };
  useRaf(() => roll(5), auto);
  const maxP = Math.max(...outcomes.map(theory)) * 1.8;
  const W = 600, H = 260, pad = 30, bw = (W - 2 * pad) / outcomes.length;
  return (
    <VizFrame title={`Würfeln: relative Häufigkeit → Wahrscheinlichkeit`}>
      <div className="row wrap" style={{ marginBottom: 8 }}>
        <div className="segmented">
          <button className={n === 1 ? 'on' : ''} onClick={() => { setN(1); setCounts(new Array(13).fill(0)); }}>1 Würfel</button>
          <button className={n === 2 ? 'on' : ''} onClick={() => { setN(2); setCounts(new Array(13).fill(0)); }}>Augensumme 2 Würfel</button>
        </div>
        <span style={{ fontSize: 28, letterSpacing: 4 }}>{last.map((v) => '⚀⚁⚂⚃⚄⚅'[v - 1]).join(' ')}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`}>
        <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} stroke="rgba(255,255,255,0.25)" />
        {outcomes.map((k, i) => {
          const rel = total ? counts[k] / total : 0;
          const h = (rel / maxP) * (H - 2 * pad);
          const th = (theory(k) / maxP) * (H - 2 * pad);
          return (
            <g key={k}>
              <rect x={pad + i * bw + 6} y={H - pad - h} width={bw - 12} height={h} rx={5} fill="url(#diceGrad)" />
              <line x1={pad + i * bw + 2} x2={pad + (i + 1) * bw - 2} y1={H - pad - th} y2={H - pad - th} stroke={COLORS.yellow} strokeWidth={2.5} />
              <text x={pad + i * bw + bw / 2} y={H - pad + 16} className="axis-label" textAnchor="middle">{k}</text>
              {total > 0 && <text x={pad + i * bw + bw / 2} y={H - pad - h - 5} className="axis-label" textAnchor="middle">{(rel * 100).toFixed(1)}%</text>}
            </g>
          );
        })}
        <defs>
          <linearGradient id="diceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b6cff" />
            <stop offset="1" stopColor="#4f8cff" />
          </linearGradient>
        </defs>
      </svg>
      <div className="viz-readout">
        <button className="chip" onClick={() => roll(1)}>1× würfeln</button>
        <button className="chip" onClick={() => roll(10)}>10×</button>
        <button className="chip" onClick={() => roll(100)}>100×</button>
        <button className="chip" onClick={() => roll(1000)}>1000×</button>
        <button className={`chip ${auto ? 'on' : ''}`} onClick={() => setAuto(!auto)}>{auto ? <Pause size={13} /> : <Play size={13} />} Dauerwurf</button>
        <button className="chip" onClick={() => { setCounts(new Array(13).fill(0)); setLast([]); }}><RotateCcw size={13} /> Zurücksetzen</button>
      </div>
      <div className="viz-readout">
        <span className="chip">{total.toLocaleString('de-DE')} Würfe</span>
        <span className="chip" style={{ color: COLORS.yellow }}>— gelbe Linie: theoretische Wahrscheinlichkeit</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Baumdiagramm (Urne) ----------------

export function ProbabilityTree({ red = 3, blue = 2 }: { red?: number; blue?: number }) {
  const [r, setR] = useState(red);
  const [bl, setB] = useState(blue);
  const [replace, setReplace] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const N = r + bl;
  const p1 = { R: r / N, B: bl / N };
  const p2 = (first: 'R' | 'B') => {
    if (replace) return p1;
    const rr = first === 'R' ? r - 1 : r;
    const bb = first === 'B' ? bl - 1 : bl;
    const n2 = rr + bb;
    return n2 ? { R: rr / n2, B: bb / n2 } : { R: 0, B: 0 };
  };
  const frac = (num: number, den: number) => `${num}/${den}`;
  const f1 = { R: frac(r, N), B: frac(bl, N) };
  const f2 = (first: 'R' | 'B', second: 'R' | 'B') => {
    if (replace) return second === 'R' ? frac(r, N) : frac(bl, N);
    const rr = first === 'R' ? r - 1 : r;
    const bb = first === 'B' ? bl - 1 : bl;
    return frac(second === 'R' ? rr : bb, N - 1);
  };
  const paths = (['R', 'B'] as const).flatMap((a) => (['R', 'B'] as const).map((b) => ({ id: a + b, a, b, p: p1[a] * p2(a)[b] })));
  const col = (c: string) => (c === 'R' ? COLORS.red : COLORS.g);
  const x0 = 40, x1 = 230, x2 = 430;
  const y1 = { R: 90, B: 250 };
  const y2: Record<string, number> = { RR: 45, RB: 135, BR: 205, BB: 295 };
  const atLeastOneRed = paths.filter((p) => p.id.includes('R')).reduce((a, p) => a + p.p, 0);
  return (
    <VizFrame title="Baumdiagramm: zweimal ziehen" hint="Pfad antippen">
      <svg viewBox="0 0 600 340">
        <circle cx={x0} cy={170} r={6} fill="#fff" />
        {(['R', 'B'] as const).map((a) => (
          <g key={a}>
            <line x1={x0} y1={170} x2={x1} y2={y1[a]} stroke={sel?.[0] === a ? COLORS.yellow : 'rgba(255,255,255,0.35)'} strokeWidth={sel?.[0] === a ? 3 : 1.5} />
            <text x={(x0 + x1) / 2} y={(170 + y1[a]) / 2 - 8} className="vt" textAnchor="middle">{f1[a]}</text>
            <circle cx={x1} cy={y1[a]} r={13} fill={col(a)} />
            {(['R', 'B'] as const).map((b) => {
              const id = a + b;
              const p = paths.find((x) => x.id === id)!;
              return (
                <g key={id} onClick={() => setSel(sel === id ? null : id)} style={{ cursor: 'pointer' }}>
                  <line x1={x1} y1={y1[a]} x2={x2} y2={y2[id]} stroke={sel === id ? COLORS.yellow : 'rgba(255,255,255,0.35)'} strokeWidth={sel === id ? 3 : 1.5} />
                  <text x={(x1 + x2) / 2} y={(y1[a] + y2[id]) / 2 - 6} className="vt" textAnchor="middle">{f2(a, b)}</text>
                  <circle cx={x2} cy={y2[id]} r={11} fill={col(b)} />
                  <text x={x2 + 22} y={y2[id] + 4} className="vt" fill={sel === id ? COLORS.yellow : undefined}>
                    {a === 'R' ? 'rot' : 'blau'}, {b === 'R' ? 'rot' : 'blau'}: {fmt(p.p, 3)}
                  </text>
                  <rect x={x1} y={Math.min(y1[a], y2[id]) - 10} width={x2 - x1 + 160} height={Math.abs(y1[a] - y2[id]) + 20} fill="transparent" />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <div className="viz-controls">
        <Slider label="rote Kugeln" value={r} min={1} max={8} onChange={setR} />
        <Slider label="blaue Kugeln" value={bl} min={1} max={8} onChange={setB} />
      </div>
      <div className="viz-readout">
        <button className={`chip ${!replace ? 'on' : ''}`} onClick={() => setReplace(false)}>ohne Zurücklegen</button>
        <button className={`chip ${replace ? 'on' : ''}`} onClick={() => setReplace(true)}>mit Zurücklegen</button>
      </div>
      <div className="viz-readout">
        {sel && <span className="chip" style={{ color: COLORS.yellow }}>Pfadregel: Wahrscheinlichkeiten entlang des Pfades multiplizieren = {fmt(paths.find((p) => p.id === sel)!.p, 4)}</span>}
        <span className="chip">P(mindestens eine rote) = {fmt(atLeastOneRed, 4)}</span>
        <span className="chip">Summenregel: Summe aller Pfade = {fmt(paths.reduce((a, p) => a + p.p, 0), 2)}</span>
      </div>
    </VizFrame>
  );
}

