// Globale Effekte: Toasts, XP-Anzeige, Konfetti, Level-Up und neue Erfolge.
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Info, XCircle, Zap } from 'lucide-react';
import { bus, state } from '../lib/store';
import { ACHIEVEMENTS, LEVEL_TITLES } from '../lib/gamification';
import { Sheet } from './ui';
import { Icon } from './icons';
import { sound } from '../lib/sound';

interface ToastItem {
  id: number;
  text: string;
  tone: string;
  icon?: string;
}

export function Effects() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [xp, setXp] = useState<{ id: number; amount: number } | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [confetti, setConfetti] = useState(0);
  const idRef = useRef(0);

  useEffect(
    () =>
      bus.on((e) => {
        const id = ++idRef.current;
        if (e.type === 'toast') {
          setToasts((t) => [...t.slice(-2), { id, text: e.text, tone: e.tone ?? 'info', icon: e.icon }]);
          setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
        }
        if (e.type === 'xp') setXp({ id, amount: e.amount });
        if (e.type === 'levelup') setLevel(e.level);
        if (e.type === 'confetti') setConfetti((c) => c + 1);
        if (e.type === 'achievement') {
          const a = ACHIEVEMENTS.find((x) => x.id === e.id);
          if (a) {
            sound('complete');
            setToasts((t) => [...t.slice(-2), { id, text: `Erfolg freigeschaltet: ${a.title}`, tone: 'success', icon: a.icon }]);
            setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
            setConfetti((c) => c + 1);
          }
        }
      }),
    [],
  );

  return (
    <>
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.icon ? (
              <Icon name={t.icon} size={18} style={{ color: 'var(--xp)' }} />
            ) : t.tone === 'success' ? (
              <CheckCircle2 size={18} color="var(--success)" />
            ) : t.tone === 'error' ? (
              <XCircle size={18} color="var(--error)" />
            ) : (
              <Info size={18} color="var(--accent-2)" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
      {xp && (
        <div key={xp.id} className="xp-float" onAnimationEnd={() => setXp(null)}>
          <Zap size={18} style={{ verticalAlign: -2 }} /> +{xp.amount} XP
        </div>
      )}
      {confetti > 0 && <Confetti key={confetti} />}
      <Sheet open={level !== null} onClose={() => setLevel(null)}>
        <div className="result-hero">
          <div className="big-emoji">🎉</div>
          <h1 style={{ marginTop: 12 }}>Level {level}!</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Du bist jetzt <b style={{ color: 'var(--text)' }}>{LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.floor(((level ?? 1) - 1) / 3))]}</b>. Weiter so!
          </p>
          <button className="btn primary big block" style={{ marginTop: 22 }} onClick={() => setLevel(null)}>
            Weiterlernen
          </button>
        </div>
      </Sheet>
    </>
  );
}

function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (state.profile.settings.reduceMotion) return;
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ['#8b6cff', '#4f8cff', '#2fd38c', '#ffcc4d', '#ff5c8a', '#ff8a3d'];
    const parts = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120,
      y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * 6 + 4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let raf = 0;
    let t = 0;
    const tick = () => {
      t++;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of parts) {
        p.vy += 0.35;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - t / 160);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        ctx.restore();
      }
      if (t < 160) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="confetti-canvas" style={{ width: '100vw', height: '100vh' }} />;
}
