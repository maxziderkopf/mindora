// Physik- und Englisch-Visualisierungen: schräger Wurf, schiefe Ebene, Stromkreise, Zeitformen.
import { useMemo, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { fmt } from '../lib/mathExpr';
import { Arrow, COLORS, Slider, VizFrame, useRaf } from './kit';

const G = 9.81;

// ---------------- Schräger Wurf ----------------

export function Projectile({ v0: v0Init = 15, angle: angleInit = 45, h0: h0Init = 0 }: { v0?: number; angle?: number; h0?: number }) {
  const [v0, setV0] = useState(v0Init);
  const [deg, setDeg] = useState(angleInit);
  const [h0, setH0] = useState(h0Init);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [trail, setTrail] = useState(true);
  const a = (deg * Math.PI) / 180;
  const vx = v0 * Math.cos(a), vy = v0 * Math.sin(a);
  const tf = (vy + Math.sqrt(vy * vy + 2 * G * h0)) / G;
  const range = vx * tf;
  const hmax = h0 + (vy * vy) / (2 * G);
  useRaf((dt) => {
    setT((cur) => {
      const n = cur + dt;
      if (n >= tf) {
        setRunning(false);
        return tf;
      }
      return n;
    });
  }, running);
  const W = 600, H = 320, pad = 30;
  const maxX = Math.max(40, range * 1.1), maxY = Math.max(15, hmax * 1.25);
  const sc = Math.min((W - 2 * pad) / maxX, (H - 2 * pad) / maxY);
  const X = (x: number) => pad + x * sc, Y = (y: number) => H - pad - y * sc;
  const pos = (tt: number) => ({ x: vx * tt, y: h0 + vy * tt - 0.5 * G * tt * tt });
  const p = pos(t);
  const vyt = vy - G * t;
  let path = '';
  for (let i = 0; i <= 80; i++) {
    const q = pos((tf * i) / 80);
    path += `${i ? 'L' : 'M'}${X(q.x)},${Y(q.y)}`;
  }
  const vs = 2.2; // Pfeilskalierung
  return (
    <VizFrame title="Schräger Wurf (ohne Luftwiderstand)">
      <svg viewBox={`0 0 ${W} ${H}`}>
        <line x1={pad} x2={W - pad / 2} y1={Y(0)} y2={Y(0)} stroke="rgba(255,255,255,0.3)" />
        {Array.from({ length: Math.floor(maxX / 10) + 1 }, (_, i) => (
          <text key={i} x={X(i * 10)} y={Y(0) + 16} className="axis-label" textAnchor="middle">{i * 10} m</text>
        ))}
        {h0 > 0 && <rect x={X(0) - 14} y={Y(h0)} width={14} height={Y(0) - Y(h0)} fill="rgba(255,255,255,0.08)" />}
        {trail && <path d={path} fill="none" stroke="rgba(139,108,255,0.45)" strokeWidth={2} strokeDasharray="5 5" />}
        <line x1={X(0)} x2={X(range)} y1={Y(hmax)} y2={Y(hmax)} stroke="rgba(255,204,77,0.25)" strokeDasharray="3 4" />
        <text x={X(vx * (vy / G))} y={Y(hmax) - 6} fill={COLORS.yellow} fontSize={11} textAnchor="middle">h_max = {fmt(hmax)} m</text>
        <Arrow x1={X(p.x)} y1={Y(p.y)} x2={X(p.x) + vx * vs} y2={Y(p.y)} color={COLORS.g} width={2} label="vₓ" />
        <Arrow x1={X(p.x)} y1={Y(p.y)} x2={X(p.x)} y2={Y(p.y) - vyt * vs} color={COLORS.red} width={2} label="v_y" />
        <Arrow x1={X(p.x)} y1={Y(p.y)} x2={X(p.x) + vx * vs} y2={Y(p.y) - vyt * vs} color={COLORS.yellow} width={3} label="v" />
        <circle cx={X(p.x)} cy={Y(p.y)} r={9} fill="#fff" stroke={COLORS.f} strokeWidth={3} />
      </svg>
      <div className="viz-controls">
        <Slider label="Abwurfgeschwindigkeit v₀" value={v0} min={5} max={30} step={0.5} unit="m/s" onChange={(v) => { setV0(v); setT(0); }} />
        <Slider label="Abwurfwinkel α" value={deg} min={0} max={90} step={1} unit="°" onChange={(v) => { setDeg(v); setT(0); }} />
        <Slider label="Abwurfhöhe h₀" value={h0} min={0} max={20} step={0.5} unit="m" onChange={(v) => { setH0(v); setT(0); }} />
      </div>
      <div className="viz-readout">
        <button className="chip on" onClick={() => { if (t >= tf) setT(0); setRunning(!running); }}>{running ? <Pause size={13} /> : <Play size={13} />} {running ? 'Pause' : 'Werfen'}</button>
        <button className="chip" onClick={() => { setT(0); setRunning(false); }}><RotateCcw size={13} /> Zurück</button>
        <button className={`chip ${trail ? 'on' : ''}`} onClick={() => setTrail(!trail)}>Bahnkurve</button>
      </div>
      <div className="viz-readout">
        <span className="chip">t = {fmt(t)} s</span>
        <span className="chip">Wurfweite = {fmt(range)} m</span>
        <span className="chip">Flugzeit = {fmt(tf)} s</span>
        <span className="chip" style={{ color: COLORS.yellow }}>|v| = {fmt(Math.hypot(vx, vyt))} m/s</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Schiefe Ebene ----------------

export function Incline({ angle = 25, mass = 5, mu = 0.3 }: { angle?: number; mass?: number; mu?: number }) {
  const [deg, setDeg] = useState(angle);
  const [m, setM] = useState(mass);
  const [k, setK] = useState(mu);
  const a = (deg * Math.PI) / 180;
  const FG = m * G, FH = FG * Math.sin(a), FN = FG * Math.cos(a), FRmax = k * FN;
  const slides = FH > FRmax + 1e-9;
  const acc = slides ? (FH - FRmax) / m : 0;
  const W = 600, H = 330;
  const L = 420, ox = 90, oy = 290;
  const top = { x: ox + L * Math.cos(a), y: oy - L * Math.sin(a) };
  const bx = ox + L * 0.55 * Math.cos(a), by = oy - L * 0.55 * Math.sin(a);
  const bw = 60, bh = 40;
  const cx = bx - Math.sin(a) * (bh / 2), cy = by - Math.cos(a) * (bh / 2);
  const sc = 120 / Math.max(FG, 1); // Pfeillänge relativ zur Gewichtskraft
  const down = { x: -Math.cos(a), y: Math.sin(a) }; // hangabwärts (SVG)
  const normal = { x: -Math.sin(a), y: -Math.cos(a) }; // senkrecht von der Ebene weg
  return (
    <VizFrame title="Kräfte an der schiefen Ebene">
      <svg viewBox={`0 0 ${W} ${H}`}>
        <polygon points={`${ox},${oy} ${top.x},${oy} ${top.x},${top.y}`} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        <path d={`M${ox + 50},${oy} A50,50 0 0,0 ${ox + 50 * Math.cos(a)},${oy - 50 * Math.sin(a)}`} fill="none" stroke={COLORS.yellow} strokeWidth={2} />
        <text x={ox + 58} y={oy - 10} fill={COLORS.yellow} fontSize={13}>α = {deg}°</text>
        <g transform={`rotate(${-deg} ${bx} ${by})`}>
          <rect x={bx - bw / 2} y={by - bh} width={bw} height={bh} rx={6} fill="rgba(139,108,255,0.45)" stroke={COLORS.f} strokeWidth={2} />
          <text x={bx} y={by - bh / 2 + 5} textAnchor="middle" fill="#fff" fontWeight={800} fontSize={13}>{m} kg</text>
        </g>
        <Arrow x1={cx} y1={cy} x2={cx} y2={cy + FG * sc} color="#eceef6" label="F_G" />
        <Arrow x1={cx} y1={cy} x2={cx + down.x * FH * sc} y2={cy + down.y * FH * sc} color={COLORS.red} label="F_H" />
        <Arrow x1={cx} y1={cy} x2={cx - normal.x * FN * sc} y2={cy - normal.y * FN * sc} color={COLORS.g} label="F_N" dashed />
        <Arrow x1={cx} y1={cy} x2={cx - down.x * Math.min(FRmax, FH) * sc} y2={cy - down.y * Math.min(FRmax, FH) * sc} color={COLORS.ok} label="F_R" />
      </svg>
      <div className="viz-controls">
        <Slider label="Neigungswinkel α" value={deg} min={0} max={60} step={1} unit="°" onChange={setDeg} />
        <Slider label="Masse m" value={m} min={1} max={20} step={1} unit="kg" onChange={setM} />
        <Slider label="Reibungszahl μ" value={k} min={0} max={1} step={0.05} onChange={setK} digits={2} />
      </div>
      <div className="viz-readout">
        <span className="chip">F_G = m·g = {fmt(FG)} N</span>
        <span className="chip" style={{ color: COLORS.red }}>F_H = F_G·sin α = {fmt(FH)} N</span>
        <span className="chip" style={{ color: COLORS.g }}>F_N = F_G·cos α = {fmt(FN)} N</span>
        <span className="chip" style={{ color: COLORS.ok }}>F_R,max = μ·F_N = {fmt(FRmax)} N</span>
        <span className={`chip ${slides ? 'warning' : 'success'}`}>{slides ? `Körper rutscht: a ≈ ${fmt(acc)} m/s²` : 'Körper bleibt liegen (Haftreibung reicht)'}</span>
      </div>
    </VizFrame>
  );
}

// ---------------- Stromkreis ----------------

export function Circuit({ mode: initial = 'reihe' }: { mode?: 'reihe' | 'parallel' }) {
  const [mode, setMode] = useState<'reihe' | 'parallel'>(initial);
  const [U, setU] = useState(12);
  const [R1, setR1] = useState(100);
  const [R2, setR2] = useState(200);
  const series = mode === 'reihe';
  const Rg = series ? R1 + R2 : 1 / (1 / R1 + 1 / R2);
  const I = U / Rg;
  const I1 = series ? I : U / R1, I2 = series ? I : U / R2;
  const U1 = I1 * R1, U2 = I2 * R2;
  // Weg der gelben Punkte: in Stromrichtung, also vom Pluspol (langer Strich) zum Minuspol
  const outer = 'M80,60 L520,60 L520,260 L80,260 Z';
  const W = 600, H = 320;
  const dots = (len: number, current: number, path: string, key: string) => {
    const n = Math.max(1, Math.round(len / 40));
    const dur = len / Math.min(600, 24 + 2000 * current);
    return Array.from({ length: n }, (_, i) => (
      <circle key={key + i} r={4} fill={COLORS.yellow}>
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={path} begin={`${-(i / n) * dur}s`} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
      </circle>
    ));
  };
  const resistor = (x: number, y: number, label: string, vertical = false, current = 0) => (
    <g>
      <rect x={vertical ? x - 14 : x - 40} y={vertical ? y - 40 : y - 14} width={vertical ? 28 : 80} height={vertical ? 80 : 28} rx={6} fill="#141824" stroke={COLORS.f} strokeWidth={2.5} />
      <text x={x + (vertical ? 24 : 0)} y={y + (vertical ? 4 : -22)} fill="#eceef6" fontSize={13} fontWeight={700} textAnchor={vertical ? 'start' : 'middle'}>{label}</text>
      {current > 0 && <text x={x + (vertical ? 24 : 0)} y={y + (vertical ? 22 : 34)} fill={COLORS.yellow} fontSize={11} textAnchor={vertical ? 'start' : 'middle'}>{fmt(current * 1000, 1)} mA</text>}
    </g>
  );
  return (
    <VizFrame title={series ? 'Reihenschaltung' : 'Parallelschaltung'}>
      <div className="segmented" style={{ marginBottom: 10 }}>
        <button className={series ? 'on' : ''} onClick={() => setMode('reihe')}>Reihenschaltung</button>
        <button className={!series ? 'on' : ''} onClick={() => setMode('parallel')}>Parallelschaltung</button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} key={mode + Math.round(I * 1000)}>
        {series ? (
          <>
            <path d={outer} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
            {dots(1280, I, 'M80,160 L80,60 L520,60 L520,260 L80,260 L80,160', 's')}
            {resistor(230, 60, `R₁ = ${R1} Ω`)}
            {resistor(380, 60, `R₂ = ${R2} Ω`)}
          </>
        ) : (
          <>
            <path d="M80,60 L460,60 L460,260 L80,260 Z M300,60 L300,260" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
            {dots(220, I, 'M80,160 L80,60 L200,60', 'a')}
            {dots(400, I1, 'M200,60 L300,60 L300,260 L200,260', 'b')}
            {dots(720, I2, 'M200,60 L460,60 L460,260 L200,260', 'c')}
            {dots(220, I, 'M200,260 L80,260 L80,160', 'd')}
            {resistor(300, 160, `R₁ = ${R1} Ω`, true, I1)}
            {resistor(460, 160, `R₂ = ${R2} Ω`, true, I2)}
          </>
        )}
        <rect x={64} y={135} width={32} height={50} fill="#0c0f19" />
        <line x1={58} x2={102} y1={148} y2={148} stroke="#eceef6" strokeWidth={4} />
        <line x1={68} x2={92} y1={170} y2={170} stroke="#eceef6" strokeWidth={8} />
        <text x={112} y={164} fill="#eceef6" fontSize={13} fontWeight={700}>U = {U} V</text>
      </svg>
      <div className="viz-controls">
        <Slider label="Spannung U" value={U} min={1} max={24} step={1} unit="V" onChange={setU} />
        <Slider label="Widerstand R₁" value={R1} min={10} max={500} step={10} unit="Ω" onChange={setR1} />
        <Slider label="Widerstand R₂" value={R2} min={10} max={500} step={10} unit="Ω" onChange={setR2} />
      </div>
      <div className="viz-readout">
        <span className="chip">R_ges = {fmt(Rg, 1)} Ω</span>
        <span className="chip" style={{ color: COLORS.yellow }}>I_ges = {fmt(I * 1000, 1)} mA</span>
        <span className="chip">U₁ = {fmt(U1)} V</span>
        <span className="chip">U₂ = {fmt(U2)} V</span>
        <span className="chip">I₁ = {fmt(I1 * 1000, 1)} mA</span>
        <span className="chip">I₂ = {fmt(I2 * 1000, 1)} mA</span>
      </div>
      <p className="small muted" style={{ marginTop: 8 }}>
        {series ? 'Reihe: Überall fließt derselbe Strom. Die Spannungen addieren sich: U = U₁ + U₂. Gesamtwiderstand: R = R₁ + R₂.' : 'Parallel: An jedem Zweig liegt dieselbe Spannung. Die Ströme addieren sich: I = I₁ + I₂. Der Gesamtwiderstand ist kleiner als der kleinste Einzelwiderstand.'}
        {' '}Die gelben Punkte zeigen die Stromrichtung (von Plus nach Minus) – je schneller, desto größer der Strom.
      </p>
    </VizFrame>
  );
}

// ---------------- Englische Zeitformen ----------------

interface Tense { id: string; name: string; form: string; use: string; signal: string; example: string; kind: 'point' | 'span' | 'habit' | 'bridge' | 'future' | 'plan'; at: number; to?: number }

const TENSES: Tense[] = [
  { id: 'sp', name: 'Simple Present', form: 'I work / he work**s**', use: 'Gewohnheiten, Fakten, Fahrpläne', signal: 'always, usually, often, every day, never', example: 'She **plays** football every Saturday.', kind: 'habit', at: 0 },
  { id: 'pp', name: 'Present Progressive', form: 'am/is/are + -ing', use: 'Handlung läuft genau jetzt', signal: 'now, at the moment, look!, listen!', example: 'Look! It **is raining**.', kind: 'span', at: -0.08, to: 0.08 },
  { id: 'spa', name: 'Simple Past', form: 'worked / went (2. Form)', use: 'abgeschlossene Handlung in der Vergangenheit, Zeitpunkt bekannt', signal: 'yesterday, last week, ago, in 2020', example: 'We **visited** London last summer.', kind: 'point', at: -0.6 },
  { id: 'pap', name: 'Past Progressive', form: 'was/were + -ing', use: 'Handlung lief in der Vergangenheit gerade, als etwas passierte', signal: 'while, when, at 8 o’clock yesterday', example: 'I **was reading** when the phone rang.', kind: 'span', at: -0.75, to: -0.45 },
  { id: 'prp', name: 'Present Perfect', form: 'have/has + 3. Form', use: 'Vergangenes mit Bezug zur Gegenwart, Zeitpunkt unwichtig', signal: 'already, just, yet, ever, never, since, for', example: 'I **have** already **finished** my homework.', kind: 'bridge', at: -0.5, to: 0 },
  { id: 'will', name: 'will-Future', form: 'will + Grundform', use: 'Vermutungen, spontane Entscheidungen, Versprechen', signal: 'I think, probably, tomorrow, maybe', example: 'I think it **will rain** tomorrow.', kind: 'future', at: 0.55 },
  { id: 'goingto', name: 'going to-Future', form: 'am/is/are going to + Grundform', use: 'Pläne und Absichten, Vorhersagen mit Anzeichen', signal: 'next week, tonight, look at the clouds', example: 'We **are going to** visit our grandparents next week.', kind: 'plan', at: 0.6 },
];

export function TenseTimeline() {
  const [id, setId] = useState('prp');
  const t = useMemo(() => TENSES.find((x) => x.id === id)!, [id]);
  const W = 600, H = 150, X = (v: number) => W / 2 + v * (W / 2 - 30), y = 80;
  return (
    <VizFrame title="Englische Zeitformen auf dem Zeitstrahl">
      <div className="row wrap" style={{ marginBottom: 10, gap: 6 }}>
        {TENSES.map((x) => (
          <button key={x.id} className={`chip ${id === x.id ? 'on' : ''}`} onClick={() => setId(x.id)}>{x.name}</button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <marker id="tt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="rgba(255,255,255,0.6)" /></marker>
        </defs>
        <line x1={20} x2={W - 14} y1={y} y2={y} stroke="rgba(255,255,255,0.5)" strokeWidth={2} markerEnd="url(#tt)" />
        <line x1={X(0)} x2={X(0)} y1={y - 26} y2={y + 26} stroke={COLORS.yellow} strokeWidth={2} />
        <text x={X(0)} y={y + 44} textAnchor="middle" fill={COLORS.yellow} fontSize={12} fontWeight={700}>jetzt</text>
        <text x={40} y={y + 44} fill="#9aa3b8" fontSize={12}>Vergangenheit</text>
        <text x={W - 40} y={y + 44} fill="#9aa3b8" fontSize={12} textAnchor="end">Zukunft</text>
        {t.kind === 'point' && <circle cx={X(t.at)} cy={y} r={11} fill={COLORS.f} style={{ animation: 'pop 0.4s var(--spring)' }} />}
        {t.kind === 'future' && <circle cx={X(t.at)} cy={y} r={11} fill="none" stroke={COLORS.f} strokeWidth={3} strokeDasharray="4 3" />}
        {t.kind === 'plan' && (
          <>
            <circle cx={X(-0.15)} cy={y} r={6} fill={COLORS.g} />
            <path d={`M${X(-0.15)},${y - 8} Q${X(0.2)},${y - 60} ${X(t.at)},${y - 12}`} fill="none" stroke={COLORS.g} strokeWidth={2} strokeDasharray="5 4" markerEnd="url(#tt)" />
            <circle cx={X(t.at)} cy={y} r={11} fill={COLORS.f} />
          </>
        )}
        {t.kind === 'span' && <rect x={X(t.at)} y={y - 9} width={X(t.to!) - X(t.at)} height={18} rx={9} fill={COLORS.f} opacity={0.85} />}
        {t.kind === 'bridge' && (
          <>
            <circle cx={X(t.at)} cy={y} r={9} fill={COLORS.f} />
            <path d={`M${X(t.at)},${y - 10} Q${X(t.at / 2)},${y - 55} ${X(0) - 4},${y - 12}`} fill="none" stroke={COLORS.f} strokeWidth={3} markerEnd="url(#tt)" />
          </>
        )}
        {t.kind === 'habit' && [-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7].map((v) => <circle key={v} cx={X(v)} cy={y} r={7} fill={COLORS.f} opacity={0.9} />)}
      </svg>
      <div className="grid two" style={{ marginTop: 8 }}>
        <div className="small"><span className="label">Bildung</span><div style={{ fontFamily: 'var(--mono)' }} dangerouslySetInnerHTML={{ __html: t.form.replace(/\*\*(.*?)\*\*/g, '<b style="color:#ffcc4d">$1</b>') }} /></div>
        <div className="small"><span className="label">Verwendung</span><div>{t.use}</div></div>
        <div className="small"><span className="label">Signalwörter</span><div><i>{t.signal}</i></div></div>
        <div className="small"><span className="label">Beispiel</span><div dangerouslySetInnerHTML={{ __html: t.example.replace(/\*\*(.*?)\*\*/g, '<b style="color:#ffcc4d">$1</b>') }} /></div>
      </div>
    </VizFrame>
  );
}
