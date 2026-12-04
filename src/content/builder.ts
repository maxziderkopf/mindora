// Baukasten für Inhaltspakete. IDs sind deterministisch, damit Updates den Lernstand behalten.
import { parseMarkup } from '../lib/markup';
import type { Block, ContentPack, Exercise, ExerciseMode, Question } from '../lib/types';

/** Template-Tag: Backslashes (LaTeX) bleiben erhalten, \` wird zu einem Backtick. */
export const md = (s: TemplateStringsArray, ...v: unknown[]) => String.raw(s, ...v).replace(/\\`/g, '`');

type Content = string | { visual: string; params?: Record<string, any>; caption?: string } | { code: string; lang: string; caption?: string };

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);

type D = 1 | 2 | 3;

export class PackBuilder {
  nodes: ContentPack['nodes'] = [];
  questions: ContentPack['questions'] = [];
  cards: ContentPack['cards'] = [];
  exercises: ContentPack['exercises'] = [];
  private order = new Map<string, number>();
  private qn = new Map<string, number>();
  private cn = new Map<string, number>();
  private en = new Map<string, number>();
  constructor(public id: string, public subjectId: string) {}

  topic(title: string, opts: { parent?: string; content?: Content[]; description?: string } = {}): string {
    const id = `${this.id}-${slug(title)}`;
    const parent = opts.parent ?? null;
    const o = (this.order.get(parent ?? '') ?? 0) + 1;
    this.order.set(parent ?? '', o);
    const blocks: Block[] = [];
    for (const c of opts.content ?? []) {
      if (typeof c === 'string') blocks.push(...parseMarkup(c));
      else if ('visual' in c) blocks.push({ id: '', type: 'visual', visual: c.visual, params: c.params, caption: c.caption });
      else blocks.push({ id: '', type: 'code', code: c.code.replace(/^\n/, ''), lang: c.lang, caption: c.caption });
    }
    blocks.forEach((b, i) => (b.id = `${id}-b${i}`));
    this.nodes.push({ id, subjectId: this.subjectId, parentId: parent, title, order: o, blocks, description: opts.description });
    return id;
  }

  private qid(node: string) {
    const n = (this.qn.get(node) ?? 0) + 1;
    this.qn.set(node, n);
    return `${node}-q${n}`;
  }
  private add(node: string, q: Omit<Question, 'id' | 'nodeId' | 'createdAt' | 'updatedAt'>) {
    this.questions.push({ ...q, id: this.qid(node), nodeId: node });
  }
  single(node: string, prompt: string, options: string[], correct: number, explanation: string, difficulty: D = 1) {
    this.add(node, { type: 'single', prompt, options, correct: [correct], explanation, difficulty });
  }
  multi(node: string, prompt: string, options: string[], correct: number[], explanation: string, difficulty: D = 2) {
    this.add(node, { type: 'multi', prompt, options, correct, explanation, difficulty });
  }
  tf(node: string, statement: string, isTrue: boolean, explanation: string, difficulty: D = 1) {
    this.add(node, { type: 'truefalse', prompt: statement, correct: [isTrue ? 1 : 0], explanation, difficulty });
  }
  input(node: string, prompt: string, answers: string[], mode: 'text' | 'number' | 'expr', explanation: string, difficulty: D = 2, tolerance?: number) {
    this.add(node, { type: 'input', prompt, answers, answerMode: mode, explanation, difficulty, tolerance });
  }
  card(node: string, front: string, back: string) {
    const n = (this.cn.get(node) ?? 0) + 1;
    this.cn.set(node, n);
    this.cards.push({ id: `${node}-c${n}`, nodeId: node, front, back });
  }
  cardsFrom(node: string, pairs: [string, string][]) {
    pairs.forEach(([f, b]) => this.card(node, f, b));
  }
  exercise(node: string, e: { title?: string; prompt: string; mode: ExerciseMode; answer: string; hints: string[]; solution: string[]; difficulty?: D; variable?: string; tolerance?: number }) {
    const n = (this.en.get(node) ?? 0) + 1;
    this.en.set(node, n);
    this.exercises.push({ ...e, difficulty: e.difficulty ?? 2, id: `${node}-e${n}`, nodeId: node } as Omit<Exercise, 'createdAt' | 'updatedAt'>);
  }

  build(subject: ContentPack['subject'], version: number): ContentPack {
    return { id: this.id, version, subject, nodes: this.nodes, questions: this.questions, cards: this.cards, exercises: this.exercises };
  }
}
