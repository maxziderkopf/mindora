// Wiederverwendbare UI-Bausteine.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Menu, WifiOff, X } from 'lucide-react';
import { navigate, useRoute } from '../lib/router';
import { FOCUS_ROUTES, openMenu, useMenu } from '../lib/menu';
import { Icon } from './icons';

export function ProgressBar({ value, className = '', thick }: { value: number; className?: string; thick?: boolean }) {
  return (
    <div className={`progress ${thick ? 'thick' : ''} ${className}`} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 7, color = 'url(#ringGrad)', children, track = 'rgba(255,255,255,0.08)' }: {
  value: number; size?: number; stroke?: number; color?: string; children?: ReactNode; track?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4d8dff" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

export function IconTile({ icon, color, size = '' }: { icon: string; color: string; size?: '' | 'sm' | 'lg' }) {
  return (
    <div className={`icon-tile ${size}`} style={{ ['--c' as any]: color }}>
      <Icon name={icon} size={size === 'lg' ? 28 : size === 'sm' ? 17 : 22} />
    </div>
  );
}

/** Öffnet auf dem Handy die Leiste mit Fächern und Themen. Am PC unsichtbar, dort steht sie immer da. */
export function MenuButton() {
  const open = useMenu();
  const route = useRoute();
  if (FOCUS_ROUTES.includes(route.parts[0] ?? '')) return null;
  return (
    <button className="iconbtn menubtn" aria-label="Fächer und Themen öffnen" aria-expanded={open} onClick={openMenu}>
      <Menu size={23} />
    </button>
  );
}

export function TopBar({ title, sub, backTo, right, onClose }: { title: ReactNode; sub?: ReactNode; backTo?: string | (() => void); right?: ReactNode; onClose?: () => void }) {
  const online = useOnline();
  return (
    <header className="topbar">
      {!online && (
        <span className="chip warning tiny" title="Offline – gespeicherte Inhalte funktionieren weiter" style={{ position: 'absolute', left: '50%', top: 'calc(var(--safe-t) + 2px)', transform: 'translateX(-50%)', padding: '1px 8px' }}>
          <WifiOff size={11} /> offline
        </span>
      )}
      <MenuButton />
      {backTo !== undefined && (
        <button className="iconbtn" aria-label="Zurück" onClick={() => (typeof backTo === 'string' ? navigate(backTo) : backTo())}>
          <ArrowLeft size={20} />
        </button>
      )}
      {onClose && (
        <button className="iconbtn" aria-label="Schließen" onClick={onClose}>
          <X size={22} />
        </button>
      )}
      <div className="title ellipsis">
        {title}
        {sub && <span className="sub ellipsis">{sub}</span>}
      </div>
      {right}
    </header>
  );
}

export function Sheet({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" style={wide ? { maxWidth: 820 } : undefined}>
        <div className="grabber" />
        {title && (
          <div className="sheet-head">
            <h2>{title}</h2>
            <button className="iconbtn sm" aria-label="Schließen" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Empty({ icon = 'sparkles', title, text, action }: { icon?: string; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={28} />
      </div>
      <h3>{title}</h3>
      {text && <p className="small">{text}</p>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode }) {
  return (
    <label className="row between" style={{ cursor: 'pointer', padding: '8px 0' }}>
      {label && <span className="grow">{label}</span>}
      <span className="switch">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span />
      </span>
    </label>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, full }: { full?: boolean; value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className={`segmented ${full ? 'full' : ''}`} role="tablist">
      {options.map((o) => (
        <button key={String(o.value)} role="tab" aria-selected={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Bestätigungsdialog als Promise. */
let confirmState: { resolve: (v: boolean) => void; text: string; danger?: boolean; ok?: string } | null = null;
let confirmListener: (() => void) | null = null;

export function confirmDialog(text: string, opts: { danger?: boolean; ok?: string } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    confirmState = { resolve, text, ...opts };
    confirmListener?.();
  });
}

export function ConfirmHost() {
  const [, force] = useState(0);
  useEffect(() => {
    confirmListener = () => force((x) => x + 1);
    return () => {
      confirmListener = null;
    };
  }, []);
  if (!confirmState) return null;
  const s = confirmState;
  const close = (v: boolean) => {
    confirmState = null;
    s.resolve(v);
    force((x) => x + 1);
  };
  return (
    <Sheet open onClose={() => close(false)} title="Bist du sicher?">
      <p className="muted" style={{ marginBottom: 18 }}>{s.text}</p>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button className="btn ghost" onClick={() => close(false)}>Abbrechen</button>
        <button className={`btn ${s.danger ? 'danger' : 'primary'}`} onClick={() => close(true)}>{s.ok ?? 'OK'}</button>
      </div>
    </Sheet>
  );
}

/** Eingabedialog als Promise (für Namen von Kapiteln etc.). */
let promptState: { resolve: (v: string | null) => void; title: string; value: string; placeholder?: string } | null = null;
let promptListener: (() => void) | null = null;

export function promptDialog(title: string, value = '', placeholder?: string): Promise<string | null> {
  return new Promise((resolve) => {
    promptState = { resolve, title, value, placeholder };
    promptListener?.();
  });
}

export function PromptHost() {
  const [, force] = useState(0);
  const [val, setVal] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    promptListener = () => {
      setVal(promptState?.value ?? '');
      force((x) => x + 1);
      setTimeout(() => ref.current?.focus(), 50);
    };
    return () => {
      promptListener = null;
    };
  }, []);
  if (!promptState) return null;
  const s = promptState;
  const close = (v: string | null) => {
    promptState = null;
    s.resolve(v);
    force((x) => x + 1);
  };
  return (
    <Sheet open onClose={() => close(null)} title={s.title}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (val.trim()) close(val.trim());
        }}
      >
        <input ref={ref} className="input" value={val} placeholder={s.placeholder} onChange={(e) => setVal(e.target.value)} />
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
          <button type="button" className="btn ghost" onClick={() => close(null)}>Abbrechen</button>
          <button type="submit" className="btn primary" disabled={!val.trim()}>Speichern</button>
        </div>
      </form>
    </Sheet>
  );
}

export function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

export function Dots({ box, total = 3 }: { box: number | null; total?: number }) {
  return (
    <span className="dots" title={box === null ? 'Noch nicht beantwortet' : box === 0 ? 'Zuletzt falsch' : `${box}× richtig in Folge`}>
      {Array.from({ length: total }, (_, i) => (
        <i key={i} className={box === 0 && i === 0 ? 'bad' : box !== null && i < box ? (box >= 2 ? 'on' : 'mid') : ''} />
      ))}
    </span>
  );
}

export function formatDuration(sec: number) {
  if (sec < 60) return `${sec} s`;
  const m = Math.round(sec / 60);
  if (m < 60) return `${m} Min.`;
  return `${Math.floor(m / 60)} Std. ${m % 60} Min.`;
}

export function relTime(ts: number) {
  const d = Date.now() - ts;
  if (d < 60_000) return 'gerade eben';
  if (d < 3600_000) return `vor ${Math.round(d / 60_000)} Min.`;
  if (d < 86400_000) return `vor ${Math.round(d / 3600_000)} Std.`;
  // nach Kalendertagen: Was 30 Stunden her ist, war gestern oder vorgestern – je nach Uhrzeit
  const tag = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((tag(Date.now()) - tag(ts)) / 86400_000);
  return days === 1 ? 'gestern' : `vor ${days} Tagen`;
}

/** Lernstand-Balken wie in Fahrschul-Apps: grün = sicher, gelb = 1× richtig, rot = zuletzt falsch, grau = neu. */
export function MasteryBar({ mastered, once, wrong, total, legend = false, thick = false }: { mastered: number; once: number; wrong: number; total: number; legend?: boolean; thick?: boolean }) {
  const fresh = Math.max(0, total - mastered - once - wrong);
  const parts = [
    { n: mastered, c: 'var(--success)', l: 'sicher' },
    { n: once, c: 'var(--warning)', l: '1× richtig' },
    { n: wrong, c: 'var(--error)', l: 'falsch' },
    { n: fresh, c: 'rgba(255,255,255,0.1)', l: 'neu' },
  ];
  return (
    <div>
      <div className={`mastery ${thick ? 'thick' : ''}`} role="img" aria-label={`${mastered} sicher, ${once} einmal richtig, ${wrong} falsch, ${fresh} neu`}>
        {total === 0 ? <i style={{ flex: 1, background: 'rgba(255,255,255,0.06)' }} /> : parts.filter((p) => p.n > 0).map((p) => <i key={p.l} style={{ flex: p.n, background: p.c }} />)}
      </div>
      {legend && (
        <div className="mastery-legend">
          {parts.map((p) => (
            <span key={p.l}>
              <b style={{ background: p.c }} /> {p.n} {p.l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
