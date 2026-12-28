// Lernaktivität: zeichnet auf, was beim Lernen passiert (Antworten, Karten, Lektionen, Lernzeit),
// und leitet daraus Statistiken ab. Bewusst ohne XP, Level, Serien, Aufgaben oder Erfolge –
// die Motivation entsteht wie in einer Fahrschul-App über den sichtbaren Lernstand.
import { memo, state, uid, upsert } from './store';
import type { EventType, ID, LearnEvent } from './types';

export function dayKey(ts = Date.now()): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export interface DayStats {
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
}

const emptyDay = (): DayStats => ({ answers: 0, correct: 0, cards: 0, sections: 0, lessons: 0, exercises: 0, exams: 0, examsPassed: 0, seconds: 0, listenSeconds: 0 });

export interface Stats {
  days: Record<string, DayStats>;
  total: DayStats;
  bySubject: Record<ID, { answers: number; correct: number; seconds: number }>;
}

export const getStats = memo((): Stats => {
  const days: Record<string, DayStats> = {};
  const total = emptyDay();
  const bySubject: Stats['bySubject'] = {};
  for (const e of Object.values(state.events)) {
    const d = (days[dayKey(e.ts)] ??= emptyDay());
    for (const t of [d, total]) {
      if (e.type === 'answer') {
        t.answers++;
        if (e.correct) t.correct++;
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
    }
    const sid = e.subjectId ?? (e.nodeId ? state.nodes[e.nodeId]?.subjectId : undefined);
    if (sid) {
      const s = (bySubject[sid] ??= { answers: 0, correct: 0, seconds: 0 });
      if (e.type === 'answer') {
        s.answers++;
        if (e.correct) s.correct++;
      }
      if (e.type === 'time' || e.type === 'listen') s.seconds += e.seconds ?? 0;
    }
  }
  return { days, total, bySubject };
});

export function todayStats(): DayStats {
  return getStats().days[dayKey()] ?? emptyDay();
}

/** Speichert ein Lernereignis (Grundlage für Statistik und Synchronisation). */
export function record(type: EventType, extra: Partial<LearnEvent> = {}): LearnEvent {
  const t = Date.now();
  const ev: LearnEvent = { id: uid(), ts: t, createdAt: t, updatedAt: t, type, xp: 0, ...extra };
  if (!ev.subjectId && ev.nodeId) ev.subjectId = state.nodes[ev.nodeId]?.subjectId;
  upsert('events', ev);
  return ev;
}

/** Misst die Lernzeit in einer Ansicht und speichert sie beim Verlassen oder wenn die App in den Hintergrund geht. */
export function startStudyTimer(nodeId?: ID) {
  let start = Date.now();
  let acc = 0;
  const speichern = () => {
    const seconds = Math.round(Math.min(acc, 3 * 3600_000) / 1000);
    if (seconds < 10) return;
    record('time', { nodeId, seconds });
    acc = 0;
  };
  const onVis = () => {
    if (document.hidden) {
      acc += Date.now() - start;
      speichern(); // Wird die App jetzt weggewischt, kommt keine Gelegenheit mehr
    } else start = Date.now();
  };
  document.addEventListener('visibilitychange', onVis);
  return () => {
    document.removeEventListener('visibilitychange', onVis);
    if (!document.hidden) acc += Date.now() - start;
    speichern();
  };
}
