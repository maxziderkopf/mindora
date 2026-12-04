// Globale Effekte: Hinweise (Toasts) und eine kleine Feier bei bestandener Prüfung.
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { bus, state } from '../lib/store';
import { Icon } from './icons';

interface ToastItem {
  id: number;
  text: string;
  tone: string;
  icon?: string;
}

export function Effects() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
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
        if (e.type === 'confetti') setConfetti((c) => c + 1);
      }),
    [],
  );

  return (
    <>
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}>
            {t.icon ? (
              <Icon name={t.icon} size={18} />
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
      {confetti > 0 && <Confetti key={confetti} />}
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
