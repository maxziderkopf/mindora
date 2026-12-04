// Gamification: XP, Level, Serien, Tages-/Wochenaufgaben und Erfolge.
// Alles wird aus dem Ereignis-Log abgeleitet – dadurch lässt es sich verlustfrei synchronisieren.
import { bus, memo, state, uid, updateProfile, upsert } from './store';
import type { EventType, ID, LearnEvent } from './types';
import { sound } from './sound';

export const XP = {
  correct: (difficulty = 1) => 8 + difficulty * 2,
  wrong: 1,
  card: [1, 2, 3, 3] as const,
  section: 3,
  lesson: 20,
  exercise: (hintsUsed = 0) => Math.max(6, 20 - hintsUsed * 4),
  exam: (percent: number) => 20 + Math.round(percent / 4),
  combo: 5,
};

export function dayKey(ts = Date.now()): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function weekKey(ts = Date.now()): string {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const w = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
  return `${d.getFullYear()}-W${String(w).padStart(2, '0')}`;
}

export interface DayStats {
  xp: number;
  answers: number;
  correct: number;
  cards: number;
  sections: number;
  lessons: number;
  exercises: number;
  exams: number;
  examsPassed: number;
  seconds: number;
  listenSeconds: number;
  maxCombo: number;
  bestQuizPercent: number;
}

const emptyDay = (): DayStats => ({
  xp: 0, answers: 0, correct: 0, cards: 0, sections: 0, lessons: 0, exercises: 0, exams: 0, examsPassed: 0, seconds: 0, listenSeconds: 0, maxCombo: 0, bestQuizPercent: 0,
});

export interface Stats {
  totalXp: number;
  days: Record<string, DayStats>;
  total: DayStats;
  streak: number;
  bestStreak: number;
  activeToday: boolean;
  bySubject: Record<ID, { answers: number; correct: number; xp: number }>;
  hours: number[]; // Aktivität nach Tageszeit
}

export const getStats = memo((): Stats => {
  const days: Record<string, DayStats> = {};
  const total = emptyDay();
  const bySubject: Stats['bySubject'] = {};
  const hours = new Array(24).fill(0);
  let totalXp = 0;
  for (const e of Object.values(state.events)) {
    const k = dayKey(e.ts);
    const d = (days[k] ??= emptyDay());
    totalXp += e.xp;
    for (const t of [d, total]) {
      t.xp += e.xp;
      if (e.type === 'answer') {
        t.answers++;
        if (e.correct) t.correct++;
        t.maxCombo = Math.max(t.maxCombo, e.meta?.combo ?? 0);
      }
      if (e.type === 'card') t.cards++;
      if (e.type === 'section') t.sections++;
      if (e.type === 'lesson') t.lessons++;
      if (e.type === 'exercise' && e.correct) t.exercises++;
      if (e.type === 'exam') {
        t.exams++;
        if (e.correct) t.examsPassed++;
      }
      if (e.type === 'time') t.seconds += e.seconds ?? 0;
      if (e.type === 'listen') t.listenSeconds += e.seconds ?? 0;
      if (e.type === 'bonus' && e.meta?.kind === 'quiz') t.bestQuizPercent = Math.max(t.bestQuizPercent, e.meta.percent ?? 0);
    }
    if (e.xp > 0) hours[new Date(e.ts).getHours()]++;
    const sid = e.subjectId ?? (e.nodeId ? state.nodes[e.nodeId]?.subjectId : undefined);
    if (sid && e.type === 'answer') {
      const s = (bySubject[sid] ??= { answers: 0, correct: 0, xp: 0 });
      s.answers++;
      if (e.correct) s.correct++;
    }
    if (sid) (bySubject[sid] ??= { answers: 0, correct: 0, xp: 0 }).xp += e.xp;
  }
  // Serie: aufeinanderfolgende Tage mit Lernaktivität (≥ 1 XP)
  const active = (k: string) => (days[k]?.xp ?? 0) > 0;
  const today = dayKey();
  const activeToday = active(today);
  let streak = 0;
  const cursor = new Date();
  if (!activeToday) cursor.setDate(cursor.getDate() - 1);
  while (active(dayKey(cursor.getTime()))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  let bestStreak = 0;
  let run = 0;
  const sortedDays = Object.keys(days).filter(active).sort();
  let prev: string | null = null;
  for (const k of sortedDays) {
    if (prev) {
      const p = new Date(prev + 'T12:00:00');
      p.setDate(p.getDate() + 1);
      run = dayKey(p.getTime()) === k ? run + 1 : 1;
    } else run = 1;
    bestStreak = Math.max(bestStreak, run);
    prev = k;
  }
  return { totalXp, days, total, streak, bestStreak: Math.max(bestStreak, streak), activeToday, bySubject, hours };
});

export function todayStats(): DayStats {
  return getStats().days[dayKey()] ?? emptyDay();
}

export function weekStats(): DayStats & { activeDays: number } {
  const wk = weekKey();
  const s = getStats();
  const out = { ...emptyDay(), activeDays: 0 };
  for (const [k, d] of Object.entries(s.days)) {
    if (weekKey(new Date(k + 'T12:00:00').getTime()) !== wk) continue;
    for (const key of Object.keys(d) as (keyof DayStats)[]) {
      if (key === 'maxCombo' || key === 'bestQuizPercent') out[key] = Math.max(out[key], d[key]);
      else out[key] += d[key];
    }
    if (d.xp > 0) out.activeDays++;
  }
  return out;
}

// ---------- Level ----------

export const LEVEL_TITLES = ['Neuling', 'Entdecker', 'Lernender', 'Wissbegieriger', 'Denker', 'Kenner', 'Experte', 'Meister', 'Großmeister', 'Gelehrter', 'Legende'];

export function levelInfo(xp: number) {
  let level = 1;
  let need = 100;
  let base = 0;
  while (xp >= base + need) {
    base += need;
    level++;
    need = 100 + (level - 1) * 50;
  }
  const into = xp - base;
  return { level, into, need, progress: into / need, title: LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.floor((level - 1) / 3))] };
}

// ---------- Aufgaben (Quests) ----------

export interface Quest {
  key: string;
  label: string;
  icon: string;
  target: number;
  progress: number;
  xp: number;
  done: boolean;
  claimed: boolean;
}

function seeded(seedStr: string) {
  let h = 2166136261;
  for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

type QuestDef = { id: string; icon: string; xp: number; label: (n: number) => string; targets: number[]; metric: (d: DayStats & { activeDays?: number }) => number };

const DAILY: QuestDef[] = [
  { id: 'correct', icon: 'check', xp: 15, targets: [10, 15, 20], label: (n) => `Beantworte ${n} Fragen richtig`, metric: (d) => d.correct },
  { id: 'cards', icon: 'cards', xp: 15, targets: [10, 20], label: (n) => `Wiederhole ${n} Karteikarten`, metric: (d) => d.cards },
  { id: 'sections', icon: 'book', xp: 10, targets: [5, 8], label: (n) => `Lies ${n} Lernabschnitte`, metric: (d) => d.sections },
  { id: 'combo', icon: 'flame', xp: 15, targets: [5, 8], label: (n) => `Schaffe eine ${n}er-Kombo im Quiz`, metric: (d) => d.maxCombo },
  { id: 'exercise', icon: 'pencil', xp: 15, targets: [2, 3], label: (n) => `Löse ${n} Übungsaufgaben`, metric: (d) => d.exercises },
  { id: 'listen', icon: 'headphones', xp: 10, targets: [5], label: (n) => `Höre ${n} Minuten Lerninhalte`, metric: (d) => Math.floor(d.listenSeconds / 60) },
  { id: 'quiz80', icon: 'target', xp: 15, targets: [80], label: () => `Beende ein Quiz mit mindestens 80 %`, metric: (d) => d.bestQuizPercent },
];

const WEEKLY: QuestDef[] = [
  { id: 'wxp', icon: 'zap', xp: 60, targets: [400, 600], label: (n) => `Sammle ${n} XP diese Woche`, metric: (d) => d.xp },
  { id: 'wdays', icon: 'calendar', xp: 60, targets: [4, 5], label: (n) => `Lerne an ${n} Tagen`, metric: (d) => d.activeDays ?? 0 },
  { id: 'wexam', icon: 'trophy', xp: 50, targets: [1], label: () => `Bestehe eine Prüfungssimulation`, metric: (d) => d.examsPassed },
  { id: 'wcards', icon: 'cards', xp: 50, targets: [60, 100], label: (n) => `Wiederhole ${n} Karteikarten`, metric: (d) => d.cards },
  { id: 'wcorrect', icon: 'check', xp: 50, targets: [80, 120], label: (n) => `Beantworte ${n} Fragen richtig`, metric: (d) => d.correct },
];

function pick(defs: QuestDef[], n: number, seed: string, fixed?: QuestDef) {
  const rnd = seeded(seed);
  const pool = defs.filter((d) => d !== fixed);
  const chosen: QuestDef[] = fixed ? [fixed] : [];
  while (chosen.length < n && pool.length) chosen.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return chosen.map((d) => ({ def: d, target: d.targets[Math.floor(rnd() * d.targets.length)] }));
}

export function dailyQuests(): Quest[] {
  const day = dayKey();
  const d = todayStats();
  const goal = state.profile.settings.dailyGoal;
  const goalQuest: Quest = {
    key: `${day}:goal`, label: `Erreiche dein Tagesziel (${goal} XP)`, icon: 'goal', target: goal, progress: Math.min(goal, d.xp), xp: 10,
    done: d.xp >= goal, claimed: !!state.profile.questsClaimed[`${day}:goal`],
  };
  const rest = pick(DAILY, 2, day).map(({ def, target }) => {
    const key = `${day}:${def.id}`;
    const p = def.metric(d);
    return { key, label: def.label(target), icon: def.icon, target, progress: Math.min(target, p), xp: def.xp, done: p >= target, claimed: !!state.profile.questsClaimed[key] };
  });
  return [goalQuest, ...rest];
}

export function weeklyQuests(): Quest[] {
  const wk = weekKey();
  const d = weekStats();
  return pick(WEEKLY, 3, wk).map(({ def, target }) => {
    const key = `${wk}:${def.id}`;
    const p = def.metric(d);
    return { key, label: def.label(target), icon: def.icon, target, progress: Math.min(target, p), xp: def.xp, done: p >= target, claimed: !!state.profile.questsClaimed[key] };
  });
}

// ---------- Erfolge ----------

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  tier: 'bronze' | 'silver' | 'gold';
  check: (s: Stats) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Erste Schritte', desc: 'Die erste Frage beantwortet', icon: 'sparkles', tier: 'bronze', check: (s) => s.total.answers >= 1 },
  { id: 'correct50', title: 'Wissensdurst', desc: '50 Fragen richtig beantwortet', icon: 'check', tier: 'bronze', check: (s) => s.total.correct >= 50 },
  { id: 'correct250', title: 'Fragenprofi', desc: '250 Fragen richtig beantwortet', icon: 'check', tier: 'silver', check: (s) => s.total.correct >= 250 },
  { id: 'correct1000', title: 'Wandelndes Lexikon', desc: '1000 Fragen richtig beantwortet', icon: 'crown', tier: 'gold', check: (s) => s.total.correct >= 1000 },
  { id: 'streak3', title: 'Dranbleiber', desc: '3 Tage Lernserie', icon: 'flame', tier: 'bronze', check: (s) => s.bestStreak >= 3 },
  { id: 'streak7', title: 'Wochenheld', desc: '7 Tage Lernserie', icon: 'flame', tier: 'silver', check: (s) => s.bestStreak >= 7 },
  { id: 'streak30', title: 'Unaufhaltsam', desc: '30 Tage Lernserie', icon: 'flame', tier: 'gold', check: (s) => s.bestStreak >= 30 },
  { id: 'lesson1', title: 'Leseratte', desc: 'Die erste Lektion abgeschlossen', icon: 'book', tier: 'bronze', check: (s) => s.total.lessons >= 1 },
  { id: 'lesson10', title: 'Bücherwurm', desc: '10 Lektionen abgeschlossen', icon: 'library', tier: 'silver', check: (s) => s.total.lessons >= 10 },
  { id: 'cards100', title: 'Kartenmischer', desc: '100 Karteikarten wiederholt', icon: 'cards', tier: 'bronze', check: (s) => s.total.cards >= 100 },
  { id: 'cards500', title: 'Gedächtnispalast', desc: '500 Karteikarten wiederholt', icon: 'brain', tier: 'gold', check: (s) => s.total.cards >= 500 },
  { id: 'combo10', title: 'Lauf', desc: '10 richtige Antworten am Stück', icon: 'zap', tier: 'silver', check: (s) => s.total.maxCombo >= 10 },
  { id: 'exam', title: 'Prüfling', desc: 'Eine Prüfungssimulation bestanden', icon: 'graduation', tier: 'silver', check: (s) => s.total.examsPassed >= 1 },
  { id: 'exercise10', title: 'Rechenkünstler', desc: '10 Übungsaufgaben gelöst', icon: 'pencil', tier: 'silver', check: (s) => s.total.exercises >= 10 },
  { id: 'listen30', title: 'Ganz Ohr', desc: '30 Minuten Inhalte angehört', icon: 'headphones', tier: 'silver', check: (s) => s.total.listenSeconds >= 1800 },
  { id: 'xp1000', title: 'Tausender', desc: '1000 XP gesammelt', icon: 'star', tier: 'silver', check: (s) => s.totalXp >= 1000 },
  { id: 'xp5000', title: 'XP-Sammler', desc: '5000 XP gesammelt', icon: 'trophy', tier: 'gold', check: (s) => s.totalXp >= 5000 },
  { id: 'owl', title: 'Nachteule', desc: 'Nach 22 Uhr gelernt', icon: 'moon', tier: 'bronze', check: (s) => s.hours[22] + s.hours[23] > 0 },
  { id: 'early', title: 'Frühaufsteher', desc: 'Vor 7 Uhr gelernt', icon: 'sun', tier: 'bronze', check: (s) => s.hours.slice(4, 7).some((h) => h > 0) },
];

// ---------- Ereignisse erfassen ----------

let checking = false;

export function record(type: EventType, xp: number, extra: Partial<LearnEvent> = {}): LearnEvent {
  const before = getStats();
  const beforeLevel = levelInfo(before.totalXp).level;
  const t = Date.now();
  const ev: LearnEvent = { id: uid(), ts: t, createdAt: t, updatedAt: t, type, xp, ...extra };
  if (!ev.subjectId && ev.nodeId) ev.subjectId = state.nodes[ev.nodeId]?.subjectId;
  upsert('events', ev);
  if (xp > 0) bus.emit({ type: 'xp', amount: xp });
  if (!checking) {
    checking = true;
    try {
      afterRecord(beforeLevel);
    } finally {
      checking = false;
    }
  }
  return ev;
}

function afterRecord(beforeLevel: number) {
  // Aufgaben automatisch abschließen
  const claimed = { ...state.profile.questsClaimed };
  let changed = false;
  for (const q of [...dailyQuests(), ...weeklyQuests()]) {
    if (q.done && !q.claimed) {
      claimed[q.key] = Date.now();
      changed = true;
      updateProfile({ questsClaimed: claimed });
      record('quest', q.xp, { meta: { quest: q.key, label: q.label } });
      bus.emit({ type: 'toast', text: `Aufgabe geschafft: ${q.label} (+${q.xp} XP)`, tone: 'success' });
    }
  }
  if (changed) updateProfile({ questsClaimed: claimed });
  // Erfolge
  const s = getStats();
  const got = { ...state.profile.achievements };
  let newOnes = false;
  for (const a of ACHIEVEMENTS) {
    if (!got[a.id] && a.check(s)) {
      got[a.id] = Date.now();
      newOnes = true;
      bus.emit({ type: 'achievement', id: a.id });
    }
  }
  if (newOnes) updateProfile({ achievements: got });
  const lvl = levelInfo(s.totalXp).level;
  if (lvl > beforeLevel) {
    sound('levelup');
    bus.emit({ type: 'levelup', level: lvl });
    bus.emit({ type: 'confetti' });
  }
}

/** Misst die Lernzeit in einer Ansicht und speichert sie beim Verlassen. */
export function startStudyTimer(nodeId?: ID) {
  let start = Date.now();
  let acc = 0;
  const onVis = () => {
    if (document.hidden) {
      acc += Date.now() - start;
    } else start = Date.now();
  };
  document.addEventListener('visibilitychange', onVis);
  return () => {
    document.removeEventListener('visibilitychange', onVis);
    if (!document.hidden) acc += Date.now() - start;
    const seconds = Math.round(Math.min(acc, 3 * 3600_000) / 1000);
    if (seconds >= 10) record('time', 0, { nodeId, seconds });
  };
}
