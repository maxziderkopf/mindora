// Eine Seite vergrößern und verschieben wie in einer Foto-App: Ein Finger schiebt in alle Richtungen, zwei Finger
// zoomen, doppelt tippen vergrößert. Am PC: mit der Maus ziehen, Mausrad schiebt, Strg + Mausrad zoomt.

export interface Ansicht {
  /** Vergrößerung, 1 = Seite so breit wie die Fläche. */
  z: number;
  /** Linke obere Ecke der Seite in der Fläche. */
  x: number;
  y: number;
}

/** Breite und Höhe der Fläche und der Seite bei 100 %. */
export interface Masse {
  fb: number;
  fh: number;
  sb: number;
  sh: number;
}

export interface Zoomer {
  /** Eine halbe Stufe größer (1) oder kleiner (-1), um die Mitte herum. */
  stufe(richtung: 1 | -1): void;
  /** Schiebt die Seite um so viele Pixel. */
  schieben(dx: number, dy: number): void;
  ende(): void;
}

type Punkt = { x: number; y: number };

export const MAX_ZOOM = 4;
const TIPP_ZOOM = 2; // eine Spalte einer zweispaltigen Seite füllt das Handy
const SEITE_MAX = 900; // am PC wird die Seite bei 100 % nicht breiter

const grenze = (z: number) => Math.min(MAX_ZOOM, Math.max(1, z));
const abstand = (a: Punkt, b: Punkt) => Math.hypot(a.x - b.x, a.y - b.y);
/** Passt die Seite ganz hinein, liegt sie in der Mitte. Sonst lässt sie sich schieben, bis ihr Rand am Rand der Fläche ist. */
const lage = (pos: number, flaeche: number, seite: number) => (seite <= flaeche ? (flaeche - seite) / 2 : Math.min(0, Math.max(flaeche - seite, pos)));

export function begrenzt(a: Ansicht, m: Masse): Ansicht {
  const z = grenze(a.z);
  return { z, x: lage(a.x, m.fb, m.sb * z), y: lage(a.y, m.fh, m.sh * z) };
}

/** Zoomt auf z, der Punkt p der Fläche bleibt dabei stehen. */
export function gezoomt(a: Ansicht, z: number, p: Punkt): Ansicht {
  const neu = grenze(z);
  const f = neu / a.z;
  return { z: neu, x: p.x - (p.x - a.x) * f, y: p.y - (p.y - a.y) * f };
}

/** Macht aus einer Fläche und dem Blatt darin (Höhe : Breite = verhaeltnis) eine Ansicht zum Zoomen und Schieben. */
export function zoomFlaeche(flaeche: HTMLElement, blatt: HTMLElement, verhaeltnis: number, onZoom: (z: number) => void): Zoomer {
  const messen = (): Masse => {
    const sb = Math.min(flaeche.clientWidth, SEITE_MAX);
    return { fb: flaeche.clientWidth, fh: flaeche.clientHeight, sb, sh: sb * verhaeltnis };
  };
  let m = messen();
  let a: Ansicht = { z: 1, x: 0, y: 0 };
  let ziel: Ansicht | null = null; // wohin die Seite gerade gleitet
  let lauf = 0;
  const finger = new Map<number, Punkt>();
  let spur: (Punkt & { t: number })[] = []; // letzte Zehntelsekunde, für den Schwung beim Loslassen
  let druck: (Punkt & { t: number }) | null = null; // ein Finger liegt auf und hat sich noch kaum bewegt
  let getippt: (Punkt & { t: number }) | null = null; // vorheriger kurzer Tipp
  let gezwickt = -Infinity; // wann zuletzt zwei Finger auflagen

  const zeigen = (neu: Ansicht) => {
    a = begrenzt(neu, m);
    blatt.style.width = `${m.sb * a.z}px`;
    blatt.style.height = `${m.sh * a.z}px`;
    blatt.style.transform = `translate(${a.x}px, ${a.y}px)`;
    onZoom(a.z);
  };
  const halt = () => {
    cancelAnimationFrame(lauf);
    lauf = 0;
    ziel = null;
  };
  const ruhig = () => document.hidden || document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  const gleiten = (neu: Ansicht) => {
    halt();
    const von = a;
    const nach = begrenzt(neu, m);
    if (ruhig()) return zeigen(nach);
    ziel = nach;
    const start = performance.now();
    const schritt = (jetzt: number) => {
      const p = Math.min(1, Math.max(0, jetzt - start) / 200);
      if (p === 1) {
        halt();
        return zeigen(nach);
      }
      const e = 1 - (1 - p) ** 3;
      zeigen({ z: von.z + (nach.z - von.z) * e, x: von.x + (nach.x - von.x) * e, y: von.y + (nach.y - von.y) * e });
      lauf = requestAnimationFrame(schritt);
    };
    lauf = requestAnimationFrame(schritt);
  };
  /** Kleine Schritte sofort, große weich. */
  const gehen = (neu: Ansicht, weite: number) => {
    if (weite > 40) return gleiten(neu);
    halt();
    zeigen(neu);
  };
  /** Schwung nach dem Loslassen, vx und vy in Pixeln je Millisekunde. */
  const ausrollen = (vx: number, vy: number) => {
    if (ruhig()) return;
    let zuletzt = performance.now();
    const schritt = (jetzt: number) => {
      const dt = Math.min(40, Math.max(0, jetzt - zuletzt));
      zuletzt = jetzt;
      zeigen({ z: a.z, x: a.x + vx * dt, y: a.y + vy * dt });
      const bremse = Math.exp(-dt / 325);
      vx *= bremse;
      vy *= bremse;
      lauf = Math.hypot(vx, vy) > 0.02 ? requestAnimationFrame(schritt) : 0;
    };
    lauf = requestAnimationFrame(schritt);
  };

  const ort = (e: MouseEvent): Punkt => {
    const r = flaeche.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const runter = (e: PointerEvent) => {
    if (e.isPrimary) finger.clear(); // erster Finger: kein anderer liegt mehr auf
    if (finger.size >= 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    halt();
    try {
      flaeche.setPointerCapture(e.pointerId); // auch weiter schieben, wenn der Finger die Fläche verlässt
    } catch {
      /* Finger ist schon wieder weg */
    }
    const p = ort(e);
    finger.set(e.pointerId, p);
    spur = [];
    druck = finger.size === 1 ? { ...p, t: e.timeStamp } : null;
  };
  const bewegt = (e: PointerEvent) => {
    const alt = finger.get(e.pointerId);
    if (!alt) return;
    const p = ort(e);
    finger.set(e.pointerId, p);
    const anderer = [...finger].find(([id]) => id !== e.pointerId)?.[1];
    if (anderer) {
      const mitte = { x: (alt.x + anderer.x) / 2, y: (alt.y + anderer.y) / 2 };
      const neu = gezoomt(a, (a.z * Math.max(20, abstand(p, anderer))) / Math.max(20, abstand(alt, anderer)), mitte);
      return zeigen({ z: neu.z, x: neu.x + (p.x - alt.x) / 2, y: neu.y + (p.y - alt.y) / 2 });
    }
    if (druck && abstand(p, druck) > 8) druck = null;
    zeigen({ z: a.z, x: a.x + p.x - alt.x, y: a.y + p.y - alt.y });
    spur = [...spur.filter((s) => e.timeStamp - s.t < 100), { ...p, t: e.timeStamp }];
  };
  const hoch = (e: PointerEvent) => {
    if (!finger.delete(e.pointerId)) return;
    const [erster, letzter] = [spur[0], spur.at(-1)];
    spur = [];
    if (finger.size) gezwickt = e.timeStamp; // der zweite Finger schiebt weiter
    if (finger.size || e.type !== 'pointerup') return;
    if (druck && e.timeStamp - druck.t < 300) {
      const tipp = { ...ort(e), t: e.timeStamp };
      if (getippt && tipp.t - getippt.t < 350 && abstand(tipp, getippt) < 40) {
        getippt = null;
        if (a.z > 1.05) return gleiten(gezoomt(a, 1, tipp));
        const n = gezoomt(a, TIPP_ZOOM, tipp);
        gleiten({ z: n.z, x: n.x + m.fb / 2 - tipp.x, y: n.y + m.fh / 2 - tipp.y }); // die Stelle kommt in die Mitte
      } else getippt = tipp;
      return;
    }
    getippt = null;
    // Nach dem Zoomen heben die Finger nie genau gleichzeitig ab, das soll die Seite nicht anstoßen.
    if (letzter && letzter.t > erster.t && e.timeStamp - letzter.t < 60 && e.timeStamp - gezwickt > 150)
      ausrollen((letzter.x - erster.x) / (letzter.t - erster.t), (letzter.y - erster.y) / (letzter.t - erster.t));
  };
  const rad = (e: WheelEvent) => {
    e.preventDefault();
    const px = e.deltaMode === 1 ? 32 : 1; // Firefox zählt Zeilen
    const [dx, dy] = e.shiftKey && !e.deltaX ? [e.deltaY * px, 0] : [e.deltaX * px, e.deltaY * px];
    const von = ziel ?? a;
    const neu = e.ctrlKey ? gezoomt(von, von.z * Math.exp(-Math.max(-40, Math.min(40, dy)) / 100), ort(e)) : { z: von.z, x: von.x - dx, y: von.y - dy };
    gehen(neu, Math.hypot(dx, dy));
  };
  /** Beim Drehen des Handys bleibt die Stelle in der Mitte. */
  const neuMessen = () => {
    const alt = m;
    m = messen();
    if (!alt.sb || !m.sb) return zeigen(a);
    const f = m.sb / alt.sb;
    zeigen({ z: a.z, x: m.fb / 2 - (alt.fb / 2 - a.x) * f, y: a.y === 0 && alt.sh * a.z > alt.fh ? 0 : m.fh / 2 - (alt.fh / 2 - a.y) * f });
  };

  zeigen(a);
  const waechter = new ResizeObserver(neuMessen);
  waechter.observe(flaeche);
  flaeche.addEventListener('pointerdown', runter);
  flaeche.addEventListener('pointermove', bewegt);
  flaeche.addEventListener('pointerup', hoch);
  flaeche.addEventListener('pointercancel', hoch);
  flaeche.addEventListener('wheel', rad, { passive: false });
  return {
    stufe(richtung) {
      const von = ziel ?? a;
      const z = richtung > 0 ? (Math.floor(von.z * 2 + 0.02) + 1) / 2 : (Math.ceil(von.z * 2 - 0.02) - 1) / 2;
      gleiten(gezoomt(von, z, { x: m.fb / 2, y: m.fh / 2 }));
    },
    schieben(dx, dy) {
      const von = ziel ?? a;
      gehen({ z: von.z, x: von.x + dx, y: von.y + dy }, Math.hypot(dx, dy));
    },
    ende() {
      halt();
      waechter.disconnect();
      flaeche.removeEventListener('pointerdown', runter);
      flaeche.removeEventListener('pointermove', bewegt);
      flaeche.removeEventListener('pointerup', hoch);
      flaeche.removeEventListener('pointercancel', hoch);
      flaeche.removeEventListener('wheel', rad);
    },
  };
}
