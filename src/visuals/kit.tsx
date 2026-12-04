// Gemeinsame Bausteine für interaktive Visualisierungen.
import { useEffect, useRef, type ReactNode } from 'react';
import { MousePointerClick } from 'lucide-react';

export function VizFrame({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="visual">
      <div className="visual-head">
        <span>{title}</span>
        {hint && (
          <span className="chip tiny">
            <MousePointerClick size={13} /> {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, unit = '', digits = 1 }: {
  label: ReactNode; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; unit?: string; digits?: number;
}) {
  return (
    <label className="viz-slider">
      <span className="row">
        <span className="muted">{label}</span>
        <b>
          {value.toLocaleString('de-DE', { maximumFractionDigits: digits })}
          {unit && ` ${unit}`}
        </b>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </label>
  );
}

export function useRaf(cb: (dt: number) => void, running: boolean) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ref.current(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

export interface Scale {
  sx: (x: number) => number;
  sy: (y: number) => number;
  ix: (px: number) => number;
  iy: (py: number) => number;
  W: number;
  H: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export function makeScale(x0: number, x1: number, y0: number, y1: number, W = 600, H = 360, pad = 28): Scale {
  const sx = (x: number) => pad + ((x - x0) / (x1 - x0)) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y - y0) / (y1 - y0)) * (H - 2 * pad);
  const ix = (px: number) => x0 + ((px - pad) / (W - 2 * pad)) * (x1 - x0);
  const iy = (py: number) => y0 + ((H - pad - py) / (H - 2 * pad)) * (y1 - y0);
  return { sx, sy, ix, iy, W, H, x0, x1, y0, y1 };
}

function niceStep(range: number) {
  const raw = range / 10;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
}

export function Axes({ s, labels = true }: { s: Scale; labels?: boolean }) {
  const stepX = niceStep(s.x1 - s.x0);
  const stepY = niceStep(s.y1 - s.y0);
  const xs: number[] = [];
  for (let x = Math.ceil(s.x0 / stepX) * stepX; x <= s.x1 + 1e-9; x += stepX) xs.push(+x.toFixed(6));
  const ys: number[] = [];
  for (let y = Math.ceil(s.y0 / stepY) * stepY; y <= s.y1 + 1e-9; y += stepY) ys.push(+y.toFixed(6));
  const ox = Math.min(Math.max(s.sx(0), s.sx(s.x0)), s.sx(s.x1));
  const oy = Math.min(Math.max(s.sy(0), s.sy(s.y1)), s.sy(s.y0));
  return (
    <g>
      {xs.map((x) => (
        <line key={'gx' + x} className="gridline" x1={s.sx(x)} x2={s.sx(x)} y1={s.sy(s.y0)} y2={s.sy(s.y1)} />
      ))}
      {ys.map((y) => (
        <line key={'gy' + y} className="gridline" x1={s.sx(s.x0)} x2={s.sx(s.x1)} y1={s.sy(y)} y2={s.sy(y)} />
      ))}
      <g className="axis">
        <line x1={s.sx(s.x0)} x2={s.sx(s.x1)} y1={oy} y2={oy} />
        <line x1={ox} x2={ox} y1={s.sy(s.y0)} y2={s.sy(s.y1)} />
      </g>
      {labels &&
        xs.filter((x) => x !== 0).map((x) => (
          <text key={'lx' + x} className="axis-label" x={s.sx(x)} y={oy + 14} textAnchor="middle">
            {x.toLocaleString('de-DE')}
          </text>
        ))}
      {labels &&
        ys.filter((y) => y !== 0).map((y) => (
          <text key={'ly' + y} className="axis-label" x={ox - 6} y={s.sy(y) + 4} textAnchor="end">
            {y.toLocaleString('de-DE')}
          </text>
        ))}
    </g>
  );
}

/** Wandelt Zeiger-Koordinaten in viewBox-Koordinaten eines SVG um. */
export function svgPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const r = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  return { x: ((e.clientX - r.left) / r.width) * vb.width, y: ((e.clientY - r.top) / r.height) * vb.height };
}

/** Ziehen mit Maus/Touch auf einem SVG. */
export function useDrag(svgRef: React.RefObject<SVGSVGElement | null>, onMove: (p: { x: number; y: number }) => void) {
  const dragging = useRef(false);
  const start = (e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    if (svgRef.current) onMove(svgPoint(svgRef.current, e));
  };
  const move = (e: React.PointerEvent) => {
    if (dragging.current && svgRef.current) onMove(svgPoint(svgRef.current, e));
  };
  const end = () => {
    dragging.current = false;
  };
  return { onPointerDown: start, onPointerMove: move, onPointerUp: end, onPointerCancel: end };
}

export function Arrow({ x1, y1, x2, y2, color, width = 3, label, dashed }: { x1: number; y1: number; x2: number; y2: number; color: string; width?: number; label?: string; dashed?: boolean }) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const head = Math.min(12, len * 0.4);
  const hx = x2 - head * Math.cos(ang);
  const hy = y2 - head * Math.sin(ang);
  return (
    <g>
      {len > 1 && <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '6 5' : undefined} />}
      {len > 1 && (
        <polygon
          points={`${x2},${y2} ${hx + (head / 2) * Math.sin(ang)},${hy - (head / 2) * Math.cos(ang)} ${hx - (head / 2) * Math.sin(ang)},${hy + (head / 2) * Math.cos(ang)}`}
          fill={color}
        />
      )}
      {label && (
        <text x={x2 + 8 * Math.cos(ang) + 4} y={y2 + 8 * Math.sin(ang) + 4} fill={color} fontSize={13} fontWeight={700}>
          {label}
        </text>
      )}
    </g>
  );
}

/** Pfad einer Funktion mit Unterbrechung an Polstellen. */
export function fnPath(f: (x: number) => number, s: Scale, samples = 500): string {
  let d = '';
  let pen = false;
  let prevY = 0;
  for (let i = 0; i <= samples; i++) {
    const x = s.x0 + ((s.x1 - s.x0) * i) / samples;
    let y: number;
    try {
      y = f(x);
    } catch {
      y = NaN;
    }
    const py = s.sy(y);
    const ok = Number.isFinite(py) && Math.abs(py) < 1e5;
    if (ok && pen && Math.abs(py - prevY) > s.H * 1.5) pen = false;
    if (ok) {
      d += `${pen ? 'L' : 'M'}${s.sx(x).toFixed(2)},${py.toFixed(2)}`;
      pen = true;
      prevY = py;
    } else pen = false;
  }
  return d;
}

export const COLORS = { f: '#8b6cff', g: '#4f8cff', d: '#ffb547', ok: '#2fd38c', red: '#ff5c7a', yellow: '#ffcc4d', cyan: '#22c5e0' };
