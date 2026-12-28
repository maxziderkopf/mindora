// Lernassistent: mit API-Schlüssel und Internet über die Claude API, sonst lokal (offline) auf Basis
// der eigenen Materialien. In beiden Fällen gilt: Antworten stützen sich auf gefundene Quellen.
import { descendantIds, state, uid } from './store';
import { keyTerms, search, tokens, type Passage } from './search';
import { plain, splitSentences, truncate } from './text';
import { suggestions, weaknesses } from './progress';
import type { ChatMessage, ID, Question } from './types';

export type AssistantAction = 'ask' | 'explain' | 'example' | 'exercises' | 'summary' | 'quiz' | 'weak' | 'next';

export const ACTIONS: { id: AssistantAction; label: string; icon: string; needsInput?: boolean; hint: string }[] = [
  { id: 'ask', label: 'Frage stellen', icon: 'message', needsInput: true, hint: 'Frag etwas zu deinen Unterlagen' },
  { id: 'explain', label: 'Anders erklären', icon: 'lightbulb', hint: 'Das Thema einfacher, mit anderen Worten' },
  { id: 'example', label: 'Beispiele', icon: 'sparkles', hint: 'Beispiele aus der Praxis' },
  { id: 'exercises', label: 'Aufgaben erstellen', icon: 'pencil', hint: 'Übungsaufgaben mit Lösungen' },
  { id: 'summary', label: 'Zusammenfassen', icon: 'list', hint: 'Das Wichtigste in Kürze' },
  { id: 'quiz', label: 'Quiz aus Material', icon: 'target', hint: 'Fragen & Karteikarten erzeugen' },
  { id: 'weak', label: 'Meine Schwächen', icon: 'activity', hint: 'Was sitzt noch nicht?' },
  { id: 'next', label: 'Was als Nächstes?', icon: 'compass', hint: 'Lernempfehlung' },
];

export interface AssistantContext {
  nodeId?: ID | null;
  materialId?: ID | null;
}

export const AI_MODELS = [
  { id: 'claude-opus-5-6', label: 'Claude Opus 5.6 (beste Qualität)' },
  { id: 'claude-sonnet-5-6', label: 'Claude Sonnet 5.6 (halber Preis)' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (sehr günstig)' },
];

export function aiAvailable() {
  return !!state.profile.settings.aiKey && navigator.onLine;
}

// ---------- Kontext sammeln ----------

function contextText(ctx: AssistantContext): { title: string; text: string } | null {
  if (ctx.materialId && state.materials[ctx.materialId]) {
    const m = state.materials[ctx.materialId];
    return { title: m.title, text: m.text };
  }
  if (ctx.nodeId && state.nodes[ctx.nodeId]) {
    const ids = descendantIds(ctx.nodeId);
    const parts: string[] = [];
    for (const id of ids) {
      const n = state.nodes[id];
      for (const b of n.blocks) {
        // Inline-Markup bleibt erhalten, damit Formeln ($…$) in Antworten gerendert werden können
        if (b.type === 'heading') parts.push(`\n${b.text}`);
        else if ('text' in b && typeof b.text === 'string') parts.push(b.text.replace(/\*\*|==/g, ''));
        else if ('items' in b) parts.push(b.items.join('\n').replace(/\*\*|==/g, ''));
        else if (b.type === 'formula') parts.push(`Formel: $${b.tex}$${b.caption ? ' – ' + b.caption : ''}`);
        else if (b.type === 'code') parts.push(`Code (${b.lang}):\n${b.code}`);
      }
      for (const m of Object.values(state.materials)) if (m.nodeId === id && m.text.trim()) parts.push(`\n[Material: ${m.title}]\n${m.text}`);
    }
    return { title: state.nodes[ctx.nodeId].title, text: parts.join('\n') };
  }
  return null;
}

function scopedPassages(query: string, ctx: AssistantContext, limit = 6): Passage[] {
  const nodeIds = ctx.nodeId ? new Set(descendantIds(ctx.nodeId)) : undefined;
  let hits = search(query, { limit, nodeIds });
  if (hits.length < 2) hits = search(query, { limit });
  if (ctx.materialId) hits = [...search(query, { limit: 4 }).filter((h) => h.id === ctx.materialId), ...hits];
  const seen = new Set<string>();
  return hits.filter((h) => !seen.has(h.key) && seen.add(h.key)).slice(0, limit);
}

function sourcesOf(passages: Passage[]): ChatMessage['sources'] {
  const seen = new Set<string>();
  return passages
    .filter((p) => !seen.has(p.kind + p.id) && seen.add(p.kind + p.id))
    .map((p) => ({ kind: p.kind, id: p.id, title: p.title, snippet: truncate(p.text, 160) }));
}

// ---------- Lokaler Assistent (offline) ----------

export function extractiveSummary(text: string, maxSentences = 6): string[] {
  const sentences = text
    .split(/\n+/)
    .flatMap((p) => splitSentences(p))
    .filter((s) => s.length > 25 && s.length < 400);
  if (sentences.length <= maxSentences) return sentences;
  const freq = new Map<string, number>();
  for (const s of sentences) for (const t of new Set(tokens(s))) freq.set(t, (freq.get(t) ?? 0) + 1);
  const scored = sentences.map((s, i) => {
    const ts = tokens(s);
    const score = ts.reduce((a, t) => a + Math.log(1 + (freq.get(t) ?? 0)), 0) / Math.sqrt(ts.length + 1) + (i < 3 ? 0.6 : 0) + (/merke|wichtig|definition|bedeutet|heißt|nennt man/i.test(s) ? 1 : 0);
    return { s, i, score };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const MATH_SPLIT = /(\$[^$]*\$|`[^`]*`)/;
export const stripMath = (t: string) => t.replace(/\$[^$]*\$/g, ' ').replace(/`[^`]*`/g, ' ');
const escapeRe = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Ersetzt das erste Vorkommen eines Begriffs außerhalb von Formeln/Code durch eine Lücke. */
function blankOutsideMath(sentence: string, term: string): string | null {
  const re = new RegExp(`(^|[^\\p{L}])${escapeRe(term)}(?![\\p{L}])`, 'u');
  const parts = sentence.split(MATH_SPLIT);
  for (let i = 0; i < parts.length; i += 2) {
    if (re.test(parts[i])) {
      parts[i] = parts[i].replace(re, '$1_____');
      return parts.join('');
    }
  }
  return null;
}

/** Erzeugt Lückentext- und Auswahlfragen direkt aus dem Text (ohne KI, nichts erfunden). */
export function localQuizFromText(text: string, title: string, max = 8): { questions: Partial<Question>[]; cards: { front: string; back: string }[] } {
  const terms = keyTerms(stripMath(text), 14);
  const sentences = text
    .split(/\n+/)
    .flatMap((p) => splitSentences(p))
    .filter((s) => s.length > 40 && s.length < 260 && !/^Formel:/.test(s) && stripMath(s).split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length >= 6);
  const questions: Partial<Question>[] = [];
  const cards: { front: string; back: string }[] = [];
  const used = new Set<string>();
  for (const s of sentences) {
    if (questions.length >= max) break;
    let term = '';
    let cloze = '';
    for (const t of terms) {
      if (used.has(t)) continue;
      const c = blankOutsideMath(s, t);
      if (c) {
        term = t;
        cloze = c;
        break;
      }
    }
    if (!term) continue;
    used.add(term);
    const others = shuffle(terms.filter((t) => t !== term)).slice(0, 3);
    if (questions.length % 2 === 0 && others.length === 3) {
      const options = shuffle([term, ...others]);
      questions.push({
        type: 'single', prompt: `Welcher Begriff fehlt?\n\n„${cloze}“`, options, correct: [options.indexOf(term)],
        explanation: `Im Text heißt es: „${s}“`, difficulty: 1, source: title, generated: true,
      });
    } else {
      questions.push({
        type: 'input', answerMode: 'text', prompt: `Ergänze die Lücke:\n\n„${cloze}“`, answers: [term],
        explanation: `Im Text heißt es: „${s}“`, difficulty: 2, source: title, generated: true,
      });
    }
    cards.push({ front: `Ergänze: „${cloze}“`, back: term });
  }
  return { questions, cards };
}

function localAnswer(action: AssistantAction, input: string, ctx: AssistantContext): ChatMessage {
  const base = { id: uid(), role: 'assistant' as const, ts: Date.now(), offline: true };
  const ctxText = contextText(ctx);
  const noAi = navigator.onLine
    ? 'Tipp: Mit einem Claude-API-Schlüssel (Einstellungen → Claude) kann ich auch eigene Erklärungen, Beispiele und Aufgaben formulieren.'
    : 'Du bist offline – ich nutze nur deine gespeicherten Inhalte. Neue KI-Erklärungen gibt es, sobald du wieder online bist.';
  switch (action) {
    case 'weak': {
      const w = weaknesses(6);
      if (!w.length) return { ...base, text: 'Ich habe noch keine Schwächen gefunden. Beantworte ein paar Quizfragen und wiederhole Karteikarten – dann kann ich genauer sagen, was noch nicht sitzt.' };
      return {
        ...base,
        text: `## Diese Kapitel solltest du festigen\n\n${w.map((x) => `- **${x.node.title}** – ${x.reason}`).join('\n')}\n\nAm meisten bringt es, die Fehlerkiste zu leeren und die betroffenen Karteikarten zu wiederholen.`,
      };
    }
    case 'next': {
      const s = suggestions();
      if (!s.length) return { ...base, text: 'Alles erledigt! Hol dir mit /mindora in Claude neuen Stoff oder lege selbst ein Thema an.' };
      return { ...base, text: `## Mein Vorschlag für jetzt\n\n${s.map((x, i) => `${i + 1}. **${x.title}** – ${x.detail}`).join('\n')}` };
    }
    case 'summary': {
      if (!ctxText) return { ...base, text: 'Wähle oben ein Kapitel oder Material aus, das ich zusammenfassen soll.' };
      const sum = extractiveSummary(ctxText.text, 7);
      const terms = keyTerms(stripMath(ctxText.text), 8);
      return {
        ...base,
        text: `## Zusammenfassung: ${ctxText.title}\n\nDie wichtigsten Sätze aus deinen Unterlagen:\n\n${sum.map((s) => `- ${s}`).join('\n')}\n\n**Schlüsselbegriffe:** ${terms.join(', ')}\n\n_${noAi}_`,
        sources: [{ kind: ctx.materialId ? 'material' : 'lesson', id: (ctx.materialId ?? ctx.nodeId)!, title: ctxText.title }],
      };
    }
    case 'quiz': {
      if (!ctxText) return { ...base, text: 'Wähle oben ein Kapitel oder Material aus – daraus erstelle ich Fragen.' };
      const gen = localQuizFromText(ctxText.text, ctxText.title);
      if (!gen.questions.length) return { ...base, text: 'Der Text ist zu kurz, um daraus sinnvolle Fragen zu bilden.' };
      return {
        ...base,
        text: `Ich habe **${gen.questions.length} Fragen** und **${gen.cards.length} Karteikarten** direkt aus „${ctxText.title}“ erstellt (Lückentexte aus Originalsätzen – nichts erfunden). Prüfe sie kurz und speichere sie dann.\n\n_${noAi}_`,
        generated: gen,
      };
    }
    case 'example':
    case 'explain':
    case 'exercises':
    case 'ask': {
      const node = ctx.nodeId ? state.nodes[ctx.nodeId] : undefined;
      const parts: string[] = [];
      if (node && action !== 'ask') {
        const ids = descendantIds(node.id);
        const blocks = ids.flatMap((id) => state.nodes[id]?.blocks ?? []);
        if (action === 'example') {
          const ex = blocks.filter((b) => b.type === 'example');
          if (ex.length) parts.push(`## Beispiele aus „${node.title}“\n\n${ex.map((b: any) => `**${b.title ?? 'Beispiel'}**\n${b.text}`).join('\n\n')}`);
        }
        if (action === 'explain') {
          const deeper = blocks.filter((b) => b.type === 'deeper' || b.type === 'callout' || b.type === 'steps');
          if (deeper.length)
            parts.push(
              `## Noch einmal anders: ${node.title}\n\n${deeper
                .map((b: any) => (b.type === 'steps' ? b.items.map((x: string, i: number) => `${i + 1}. ${x}`).join('\n') : `**${b.title ?? (b.tone ? b.tone[0].toUpperCase() + b.tone.slice(1) : 'Genauer')}:** ${b.text}`))
                .join('\n\n')}`,
            );
        }
        if (action === 'exercises') {
          const exs = Object.values(state.exercises).filter((e) => ids.includes(e.nodeId));
          if (exs.length) parts.push(`## Übungsaufgaben zu „${node.title}“\n\n${exs.map((e, i) => `${i + 1}. ${e.prompt}`).join('\n')}\n\nÖffne den **Übungsmodus**, um sie mit Hilfestellungen zu lösen.`);
        }
      }
      const q = input || node?.title || '';
      const hits = q ? scopedPassages(q, ctx, 3) : [];
      if (hits.length) parts.push(`## Aus deinen Unterlagen\n\n${hits.map((h, i) => `> ${h.text}\n\n— *${h.title}* [Q${i + 1}]`).join('\n\n')}`);
      if (!parts.length)
        return {
          ...base,
          text: `Dazu habe ich in deinen gespeicherten Inhalten nichts Passendes gefunden. Ich erfinde keine Antworten ohne Quelle.\n\n_${noAi}_`,
        };
      return { ...base, text: `${parts.join('\n\n')}\n\n_${noAi}_`, sources: sourcesOf(hits) };
    }
  }
}

// ---------- Claude API ----------

const SYSTEM = `Du bist Claude, die Lernhilfe in der App „Mindora“, und hilfst einem Schüler beim Lernen (Schulstoff und eigene Themen).

Regeln für verlässliche Antworten:
- Stütze dich in erster Linie auf die mitgeschickten Quellen [Q1], [Q2] … aus den Unterlagen des Schülers und nenne sie im Text, z. B. „[Q2]“.
- Wenn die Quellen eine Frage nicht beantworten, sag das ausdrücklich. Du darfst dann gesichertes Schulwissen ergänzen, musst es aber mit „(Allgemeinwissen, nicht aus deinen Unterlagen)“ kennzeichnen.
- Erfinde niemals Quellen, Zitate, Zahlen, Jahreszahlen oder Fakten. Wenn du unsicher bist, sag es.
- Antworte auf Deutsch (bei Englisch-Themen mit englischen Beispielsätzen), klar, freundlich und schülergerecht.
- Formatierung: kurze Abschnitte mit „## “-Überschriften, Listen, **fett** für Kernbegriffe, Formeln in $…$, Code in \`…\` oder Codeblöcken. Keine Tabellen.`;

const ACTION_PROMPT: Record<AssistantAction, string> = {
  ask: 'Beantworte die Frage des Schülers.',
  explain: 'Erkläre das Thema noch einmal anders und einfacher: in kleinen Schritten, mit einer anschaulichen Analogie und einem kurzen Merksatz am Ende.',
  example: 'Gib 2–3 konkrete Beispiele aus Alltag oder Praxis, die das Thema verständlich machen, jeweils mit kurzer Erklärung.',
  exercises: 'Erstelle 4 Übungsaufgaben mit steigender Schwierigkeit. Gib zu jeder Aufgabe zuerst die Aufgabe, dann einen Tipp und am Ende einen Abschnitt „## Lösungen“ mit vollständigen Lösungswegen.',
  summary: 'Fasse die Inhalte strukturiert zusammen: Kernaussagen als Liste, wichtige Formeln/Begriffe, ein Merksatz.',
  quiz: 'Erstelle aus den Quellen Quizfragen und Karteikarten.',
  weak: '',
  next: '',
};

const QUIZ_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['questions', 'cards'],
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['type', 'prompt', 'options', 'correct', 'answers', 'explanation', 'difficulty', 'source'],
        properties: {
          type: { type: 'string', enum: ['single', 'multi', 'truefalse', 'input'] },
          prompt: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          correct: { type: 'array', items: { type: 'integer' } },
          answers: { type: 'array', items: { type: 'string' } },
          explanation: { type: 'string' },
          difficulty: { type: 'integer', enum: [1, 2, 3] },
          source: { type: 'string' },
        },
      },
    },
    cards: {
      type: 'array',
      items: { type: 'object', additionalProperties: false, required: ['front', 'back'], properties: { front: { type: 'string' }, back: { type: 'string' } } },
    },
  },
};

/** Lehnt ein Modell ab, springt ein anderes ein. Für Haiku gibt es das nicht. */
const fallback = () => (state.profile.settings.aiModel.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });

async function client() {
  // SDK erst bei Bedarf laden – hält den Start der App schlank
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  return new Anthropic({ apiKey: state.profile.settings.aiKey, dangerouslyAllowBrowser: true, maxRetries: 1 });
}

function buildSources(passages: Passage[], ctxText: { title: string; text: string } | null) {
  const blocks: string[] = [];
  if (ctxText) blocks.push(`[Q0] ${ctxText.title} (ausgewähltes Thema/Material)\n${truncate(ctxText.text, 40000)}`);
  passages.forEach((p, i) => blocks.push(`[Q${i + 1}] ${p.title}\n${p.text}`));
  return blocks.length ? blocks.join('\n\n---\n\n') : '(Keine passenden Quellen in den Unterlagen gefunden.)';
}

/** Nur Fragen übernehmen, die sich auch lösen lassen: passende Antwortnummern, mindestens eine richtige Antwort. */
export function brauchbar(q: Partial<Question>): boolean {
  const richtig = q.correct ?? [];
  const passt = (anzahl: number) => new Set(richtig).size === richtig.length && richtig.every((i) => Number.isInteger(i) && i >= 0 && i < anzahl);
  if (!q.prompt?.trim()) return false;
  if (q.type === 'truefalse') return richtig.length === 1 && passt(2);
  if (q.type === 'input') return (q.answers ?? []).some((a) => a.trim());
  const anzahl = q.options?.length ?? 0;
  return anzahl >= 2 && passt(anzahl) && (q.type === 'multi' ? richtig.length >= 1 : richtig.length === 1);
}

async function aiAnswer(action: AssistantAction, input: string, ctx: AssistantContext, history: ChatMessage[], onDelta: (t: string) => void, signal?: AbortSignal): Promise<ChatMessage> {
  const ctxText = contextText(ctx);
  const passages = scopedPassages(input || ctxText?.title || '', ctx, 6);
  const sources = buildSources(passages, ctxText);
  const sourceList = (sourcesOf(passages) ?? []).filter((s) => s.id !== (ctx.materialId ?? ctx.nodeId));
  if (ctxText) sourceList.unshift({ kind: ctx.materialId ? 'material' : 'lesson', id: (ctx.materialId ?? ctx.nodeId)!, title: ctxText.title });
  const c = await client();
  const userText = `Quellen aus den Unterlagen:\n\n${sources}\n\n---\n\nAufgabe: ${ACTION_PROMPT[action]}${input ? `\n\nNachricht des Schülers: ${input}` : ''}${ctxText ? `\n\nThema: ${ctxText.title}` : ''}`;

  if (action === 'quiz') {
    const res = await c.beta.messages.create(
      {
        model: state.profile.settings.aiModel,
        max_tokens: 16000,
        ...fallback(),
        system: SYSTEM + '\nErzeuge 6–10 abwechslungsreiche Fragen (Typen single, multi, truefalse, input) und 6–10 Karteikarten. Nur Inhalte, die durch die Quellen belegt sind. Bei truefalse: correct=[1] für wahr, [0] für falsch, options leer. Bei input: answers mit akzeptierten Antworten, options leer, correct leer. "source" nennt die Quelle, z. B. "Q1".',
        messages: [{ role: 'user', content: userText }],
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: QUIZ_SCHEMA } },
      } as any,
      { signal },
    );
    if ((res as any).stop_reason === 'refusal') throw new Error('Claude hat diese Anfrage abgelehnt.');
    if (['schema_enforcement_failed', 'max_tokens'].includes((res as any).stop_reason)) throw new Error('Die Antwort war unvollständig. Bitte versuch es noch einmal.');
    const text = (res.content as any[]).filter((b) => b.type === 'text').map((b) => b.text).join('');
    let data: { questions: any[]; cards: any[] };
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('Die KI-Antwort war kein gültiges JSON.');
    }
    const questions: Partial<Question>[] = (data.questions ?? [])
      .map((q) => ({
        ...q,
        options: q.type === 'single' || q.type === 'multi' ? q.options : undefined,
        answers: q.type === 'input' ? q.answers : undefined,
        answerMode: q.type === 'input' ? 'text' : undefined,
        source: q.source ? `${ctxText?.title ?? 'KI'} (${q.source})` : ctxText?.title,
        generated: true,
      }))
      .filter(brauchbar);
    if (!questions.length && !data.cards?.length) throw new Error('Es kamen keine brauchbaren Fragen zurück. Bitte versuch es noch einmal.');
    return {
      id: uid(), role: 'assistant', ts: Date.now(),
      text: `Ich habe **${questions.length} Fragen** und **${data.cards?.length ?? 0} Karteikarten** aus deinen Unterlagen erstellt. Prüfe sie kurz und speichere sie in einem Kapitel.`,
      generated: { questions, cards: data.cards ?? [] },
      sources: sourceList,
    };
  }

  const prior = history
    .slice(0, -1) // die aktuelle Frage kommt unten mit den Quellen
    .filter((m) => !m.offline && m.text.trim())
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.text }));
  while (prior[0]?.role === 'assistant') prior.shift();
  const stream = c.beta.messages.stream(
    {
      model: state.profile.settings.aiModel,
      max_tokens: 64000,
      ...fallback(),
      system: SYSTEM,
      output_config: { effort: 'medium' },
      messages: [...prior, { role: 'user', content: userText }],
    } as any,
    { signal },
  );
  let text = '';
  for await (const event of stream as any) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      text += event.delta.text;
      onDelta(text);
    }
  }
  const final: any = await stream.finalMessage();
  if (final.stop_reason === 'max_tokens') text += '\n\n_(Die Antwort war zu lang und wurde abgeschnitten.)_';
  if (final.stop_reason === 'refusal') text += '\n\n_(Die Antwort wurde aus Sicherheitsgründen abgebrochen.)_';
  return { id: uid(), role: 'assistant', ts: Date.now(), text, sources: sourceList };
}

export async function runAssistant(
  action: AssistantAction,
  input: string,
  ctx: AssistantContext,
  history: ChatMessage[],
  onDelta: (t: string) => void,
  signal?: AbortSignal,
): Promise<ChatMessage> {
  if (action === 'weak' || action === 'next' || !aiAvailable()) return localAnswer(action, input, ctx);
  try {
    return await aiAnswer(action, input, ctx, history, onDelta, signal);
  } catch (e: any) {
    if (signal?.aborted) throw e;
    const local = localAnswer(action, input, ctx);
    return { ...local, text: `**Claude ist gerade nicht erreichbar.** ${aiErrorText(e)}\n\nDas finde ich ohne Claude in deinen Unterlagen:\n\n${local.text}` };
  }
}

/** Verständliche Meldung zu einem Fehler der Claude API. */
export function aiErrorText(e: any): string {
  const status = e?.status;
  if (/credit balance/i.test(e?.message ?? '')) return 'Dein Guthaben in der Claude Console ist aufgebraucht.';
  if (/retention/i.test(e?.message ?? '')) return 'Dieses Modell ist mit deinen Console-Einstellungen zur Datenspeicherung nicht nutzbar. Wähle in den Einstellungen ein anderes.';
  if (status === 403) return 'Der API-Schlüssel darf dieses Modell nicht nutzen.';
  if (status === undefined && /connection|fetch|network/i.test(e?.message ?? '')) return 'Keine Verbindung zu Claude.';
  if (status === 401) return 'Der API-Schlüssel ist ungültig.';
  if (status === 429) return 'Zu viele Anfragen. Bitte warte kurz.';
  if (status >= 500) return 'Claude ist gerade überlastet. Versuch es gleich noch einmal.';
  return e?.message ?? 'Unbekannter Fehler';
}

export async function testAiKey(): Promise<string> {
  const res = await (await client()).messages.create({
    model: state.profile.settings.aiModel,
    max_tokens: 2000,
    output_config: { effort: 'low' },
    messages: [{ role: 'user', content: 'Antworte nur mit: OK' }],
  } as any);
  return (res.content as any[]).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
}

/** Frage samt Stoff als Text – zum Einfügen in die Claude-App (geht ohne API-Schlüssel). */
export function promptForClaudeApp(input: string, ctx: AssistantContext): string {
  const stoff = contextText(ctx);
  return [
    'Du bist mein Lernhelfer. Erkläre einfach, in kleinen Schritten und auf Deutsch.',
    stoff ? `Mein Lernstoff („${stoff.title}“):\n\n${truncate(stoff.text, 40000)}` : '',
    `Meine Frage: ${input.trim() || 'Erkläre mir den Stoff noch einmal einfacher und stelle mir danach 3 Fragen dazu.'}`,
  ].filter(Boolean).join('\n\n---\n\n');
}
