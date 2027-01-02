// Lernfortschritt pro Kapitel/Thema, Schwächen-Erkennung und Empfehlungen.
import { activeNodeIds, archivedIds, descendantIds, getVersion, lessonOrder, nextLesson, scopeLabel, scopeNodeIds, state, upsert } from './store';
import { angefangeneRunde, holePruefung, rundenAdresse } from './offen';
import { isDue, isMature, isNew } from './srs';
import type { ID, NodeProgress, TopicNode } from './types';

/** Lesestand eines Kapitels ergänzen. */
export function saveProgress(nodeId: ID, patch: Partial<NodeProgress>, leise = false) {
  const prev = state.progress[nodeId] ?? { readBlocks: [], completed: false };
  upsert('progress', { ...prev, ...patch, id: nodeId, lastVisited: Date.now() }, leise);
}

export interface NodeStats {
  blocks: number;
  readBlocks: number;
  questions: number;
  seen: number;
  /** Fahrschul-Lernstand: sicher = 2× in Folge richtig, einmal = 1× richtig, falsch = zuletzt falsch */
  mastered: number;
  once: number;
  wrong: number;
  attempts: number;
  correct: number;
  cards: number;
  learnedCards: number;
  matureCards: number;
  dueCards: number;
  newCards: number;
  lapses: number;
  exercises: number;
  progress: number; // 0..1
  accuracy: number | null;
}

let cacheVersion = -1;
const cache = new Map<string, NodeStats>();

function compute(nodeIds: ID[]): NodeStats {
  const set = new Set(nodeIds);
  const s: NodeStats = {
    blocks: 0, readBlocks: 0, questions: 0, seen: 0, mastered: 0, once: 0, wrong: 0, attempts: 0, correct: 0, cards: 0, learnedCards: 0,
    matureCards: 0, dueCards: 0, newCards: 0, lapses: 0, exercises: 0, progress: 0, accuracy: null,
  };
  const now = Date.now();
  for (const id of nodeIds) {
    const n = state.nodes[id];
    if (!n) continue;
    const readable = n.blocks.filter((b) => b.type !== 'heading').length;
    s.blocks += readable;
    const p = state.progress[id];
    if (p) s.readBlocks += p.completed ? readable : Math.min(readable, p.readBlocks.length);
  }
  for (const q of Object.values(state.questions)) {
    if (!set.has(q.nodeId)) continue;
    s.questions++;
    const st = state.qstats[q.id];
    if (st) {
      s.seen++;
      s.attempts += st.attempts;
      s.correct += st.correct;
      if (!st.lastCorrect) s.wrong++;
      else if (st.box >= 2) s.mastered++;
      else s.once++;
    }
  }
  for (const c of Object.values(state.cards)) {
    if (!set.has(c.nodeId)) continue;
    s.cards++;
    if (isNew(c.srs)) s.newCards++;
    else s.learnedCards++;
    if (isMature(c.srs)) s.matureCards++;
    if (isDue(c.srs, now)) s.dueCards++;
    s.lapses += c.srs.lapses;
  }
  for (const e of Object.values(state.exercises)) if (set.has(e.nodeId)) s.exercises++;
  const parts: [number, number][] = [];
  if (s.blocks) parts.push([s.readBlocks / s.blocks, 1]);
  if (s.questions) parts.push([s.mastered / s.questions, 1.5]);
  if (s.cards) parts.push([(s.learnedCards + s.matureCards) / (2 * s.cards), 1]);
  const w = parts.reduce((a, [, wt]) => a + wt, 0);
  s.progress = w ? parts.reduce((a, [v, wt]) => a + v * wt, 0) / w : 0;
  s.accuracy = s.attempts ? s.correct / s.attempts : null;
  return s;
}

function cached(key: string, ids: () => ID[]) {
  if (cacheVersion !== getVersion()) {
    cache.clear();
    cacheVersion = getVersion();
  }
  let v = cache.get(key);
  if (!v) {
    v = compute(ids());
    cache.set(key, v);
  }
  return v;
}

export const nodeStats = (nodeId: ID) => cached('n:' + nodeId, () => descendantIds(nodeId));
export const ownNodeStats = (nodeId: ID) => cached('o:' + nodeId, () => [nodeId]);
export const subjectStats = (subjectId: ID) => cached('s:' + subjectId, () => scopeNodeIds(subjectId));
export const schoolStats = () => cached('schule', () => scopeNodeIds('schule'));
export const allStats = () => cached('all', activeNodeIds);
/** Lernstand eines beliebigen Bereichs, auch mehrerer Kapitel auf einmal. */
export const scopeStats = (scope: string) => cached('b:' + scope, () => scopeNodeIds(scope));

export interface Weakness {
  node: TopicNode;
  score: number;
  accuracy: number | null;
  reason: string;
}

/** Kapitel, die noch nicht sitzen: geringe Trefferquote, viele vergessene Karten oder als schwierig markiert. */
export function weaknesses(limit = 5): Weakness[] {
  const out: Weakness[] = [];
  const weg = archivedIds();
  for (const n of Object.values(state.nodes)) {
    if (weg.has(n.id)) continue;
    const st = ownNodeStats(n.id);
    let score = 0;
    const reasons: string[] = [];
    if (st.attempts >= 3 && st.accuracy !== null && st.accuracy < 0.75) {
      score += (0.75 - st.accuracy) * 4 + Math.min(st.attempts, 20) / 20;
      reasons.push(`${Math.round(st.accuracy * 100)} % richtig`);
    }
    if (st.lapses >= 2) {
      score += Math.min(st.lapses, 10) / 5;
      reasons.push(`${st.lapses}× Karte vergessen`);
    }
    if (n.difficult) {
      score += 0.8;
      reasons.push('als schwierig markiert');
    }
    const wrong = Object.values(state.questions).filter((q) => q.nodeId === n.id && state.qstats[q.id] && !state.qstats[q.id].lastCorrect).length;
    if (wrong) {
      score += wrong * 0.3;
      reasons.push(`${wrong} offene Fehler`);
    }
    if (score > 0) out.push({ node: n, score, accuracy: st.accuracy, reason: reasons.join(' · ') });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface Suggestion {
  kind: 'review' | 'mistakes' | 'continue' | 'weak' | 'new';
  title: string;
  detail: string;
  route: string;
  nodeId?: ID;
}

/** Was sollte ich als Nächstes lernen? Reihenfolge: fällige Karten, Fehler, angefangene Lektion, Schwächen, Neues. */
export function suggestions(): Suggestion[] {
  const out: Suggestion[] = [];
  const all = allStats();
  if (all.dueCards > 0) out.push({ kind: 'review', title: `${all.dueCards} Karteikarten fällig`, detail: 'Wiederholen, bevor du sie vergisst.', route: '/cards/all' });
  const mistakes = all.wrong;
  const weg = archivedIds();
  if (mistakes > 0) out.push({ kind: 'mistakes', title: `${mistakes} Fragen aus der Fehlerkiste`, detail: 'Falsch beantwortete Fragen erneut üben.', route: '/quiz/all?mode=mistakes' });
  const last = state.profile.lastPosition;
  const lastNode = last?.nodeId ? state.nodes[last.nodeId] : undefined;
  if (lastNode && !weg.has(lastNode.id) && !state.progress[lastNode.id]?.completed && lastNode.blocks.length)
    out.push({ kind: 'continue', title: `Weiterlesen: ${lastNode.title}`, detail: 'Dort weitermachen, wo du aufgehört hast.', route: `/learn/${lastNode.id}`, nodeId: lastNode.id });
  for (const w of weaknesses(2)) out.push({ kind: 'weak', title: `Festigen: ${w.node.title}`, detail: w.reason, route: `/quiz/${w.node.id}`, nodeId: w.node.id });
  // nächste noch nicht begonnene Lektion im meistgenutzten Thema
  const subjects = Object.values(state.subjects).sort((a, b) => a.order - b.order);
  for (const s of subjects) {
    const next = lessonOrder(s.id).find((n) => n.blocks.length && !weg.has(n.id) && !state.progress[n.id]?.completed);
    if (next) {
      out.push({ kind: 'new', title: `Neu: ${next.title}`, detail: s.name, route: `/learn/${next.id}`, nodeId: next.id });
      if (out.length >= 5) break;
    }
  }
  return out.slice(0, 6);
}

export interface NextStep {
  title: string;
  detail: string;
  action: string;
  route: string;
}

/** Der eine große Knopf auf der Startseite: dort weiter, wo du aufgehört hast. */
export function nextStep(): NextStep | null {
  // Ein unterbrochenes Quiz geht vor, außer es wurde danach noch gelesen
  const runde = angefangeneRunde();
  const pruefung = holePruefung(null);
  const gelesen = state.profile.lastPosition?.nodeId ? state.profile.lastPosition.ts : 0;
  if (pruefung && pruefung.ts >= Math.max(gelesen, runde?.ts ?? 0)) {
    const rest = Math.ceil(pruefung.minuten - pruefung.benutzt / 60_000);
    return { title: 'Prüfung', detail: `Frage ${pruefung.platz + 1} von ${pruefung.fragen.length}${pruefung.minuten ? ` · noch ${rest} Min.` : ''}`, action: 'Weitermachen', route: '/exam' };
  }
  if (runde && runde.ts >= gelesen)
    return { title: scopeLabel(runde.scope), detail: `Angefangene Runde · Frage ${runde.platz + 1} von ${runde.fragen.length}`, action: 'Weitermachen', route: rundenAdresse(runde) };
  const weg = archivedIds();
  const thema = (n: TopicNode) => (n.parentId ? state.nodes[n.parentId]?.title : state.subjects[n.subjectId]?.name) ?? '';
  const lesen = (n: TopicNode): NextStep => ({ title: n.title, detail: thema(n), action: state.progress[n.id]?.readBlocks.length ? 'Weiterlesen' : 'Lesen', route: `/learn/${n.id}` });
  const letzte = state.profile.lastPosition?.nodeId;
  const n = letzte ? state.nodes[letzte] : undefined;
  if (n && !weg.has(n.id)) {
    if (n.blocks.length && !state.progress[n.id]?.completed) return lesen(n);
    const st = nodeStats(n.id);
    if (st.questions && st.mastered < st.questions) return { title: n.title, detail: `${st.mastered} von ${st.questions} Fragen sicher`, action: 'Fragen üben', route: `/quiz/${n.id}` };
    const next = nextLesson(n.id);
    if (next) return lesen(next);
  }
  for (const s of Object.values(state.subjects).sort((a, b) => a.order - b.order)) {
    const offen = lessonOrder(s.id).find((x) => x.blocks.length && !weg.has(x.id) && !state.progress[x.id]?.completed);
    if (offen) return lesen(offen);
  }
  const all = allStats();
  return all.questions ? { title: 'Alles gelesen', detail: `${all.mastered} von ${all.questions} Fragen sicher`, action: 'Fragen üben', route: '/quiz/all' } : null;
}
