// Zentrales Datenmodell von Mindora.
// Alle Entitäten tragen updatedAt, damit die Synchronisation "neuere Version gewinnt" auflösen kann.

export type ID = string;

export interface Base {
  id: ID;
  createdAt: number;
  updatedAt: number;
  /** Aus welchem Inhaltspaket der Eintrag stammt (fehlt bei eigenen Einträgen). */
  packId?: string;
  /** Platz im Lernstoff (fehlt bei eigenen Fragen, Karten und Aufgaben, die kommen danach). */
  order?: number;
}

export interface Subject extends Base {
  name: string;
  icon: string; // Schlüssel aus components/icons.tsx
  color: string; // Akzentfarbe (Hex)
  order: number;
  description?: string;
  lang?: string; // Sprache der Inhalte, z. B. "en-GB" für Englisch (für Vorlesen)
  /** false = gehört nicht zur Schule (z. B. Weltwissen); ohne Angabe ist es ein Schulfach. */
  schule?: boolean;
  packId?: string;
}

/** Ein Knoten im Themenbaum: Kapitel oder Unterkapitel – beliebig tief verschachtelt. */
export interface TopicNode extends Base {
  subjectId: ID;
  parentId: ID | null;
  title: string;
  order: number;
  favorite?: boolean;
  difficult?: boolean;
  /** Nach der Klausur weggelegt (nur bei Themen, also Knoten ohne Eltern): zählt nirgends mehr mit. */
  archived?: boolean;
  description?: string;
  /** Originalseiten (Material-IDs), auf denen dieses Kapitel beruht. */
  pageIds?: ID[];
  blocks: Block[];
  packId?: string;
}

export type CalloutTone = 'merke' | 'tipp' | 'achtung' | 'info';

export type Block =
  | { id: string; type: 'heading'; text: string }
  | { id: string; type: 'text'; text: string }
  | { id: string; type: 'callout'; tone: CalloutTone; title?: string; text: string }
  | { id: string; type: 'steps'; title?: string; items: string[] }
  | { id: string; type: 'list'; items: string[] }
  | { id: string; type: 'example'; title?: string; text: string }
  | { id: string; type: 'summary'; items: string[] }
  | { id: string; type: 'deeper'; title?: string; text: string }
  | { id: string; type: 'formula'; tex: string; caption?: string }
  | { id: string; type: 'code'; lang: string; code: string; caption?: string }
  | { id: string; type: 'visual'; visual: string; params?: Record<string, any>; caption?: string }
  | { id: string; type: 'image'; src: string; caption?: string }
  /** Gezeichnete Erklärgrafik (SVG-Quelltext), z. B. aus „3D-Druck Wissen“ */
  | { id: string; type: 'svg'; svg: string; caption?: string };

/** line = fehlerhafte Codezeile antippen, order = Zeilen in die richtige Reihenfolge bringen */
export type QuestionType = 'single' | 'multi' | 'truefalse' | 'input' | 'line' | 'order';
export type AnswerMode = 'text' | 'number' | 'expr' | 'vokabel';

export interface Question extends Base {
  nodeId: ID;
  type: QuestionType;
  prompt: string;
  options?: string[];
  /** Code-Ausschnitt zur Frage (z. B. „Was gibt der Code aus?“) */
  code?: string;
  lang?: string;
  /** line/order: die Codezeilen (bei order in richtiger Reihenfolge) */
  lines?: string[];
  /** single/multi: Indizes der richtigen Optionen; truefalse: [1] = wahr, [0] = falsch; line: [fehlerhafte Zeile] */
  correct?: number[];
  /** input: akzeptierte Antworten */
  answers?: string[];
  answerMode?: AnswerMode;
  tolerance?: number;
  explanation: string;
  difficulty: 1 | 2 | 3;
  source?: string;
  generated?: boolean;
}

export interface SrsState {
  due: number;
  interval: number; // Tage
  ease: number;
  reps: number;
  lapses: number;
  last?: number;
}

export interface Card extends Base {
  nodeId: ID;
  front: string;
  back: string;
  srs: SrsState;
  generated?: boolean;
}

/** self = Programmieraufgabe: Lösung schreiben, mit Musterlösung vergleichen, selbst bewerten */
export type ExerciseMode = 'expr' | 'number' | 'text' | 'equation' | 'self';

export interface Exercise extends Base {
  nodeId: ID;
  title?: string;
  prompt: string;
  mode: ExerciseMode;
  answer: string; // erwartete Lösung
  variable?: string; // Variable (für expr / equation), Standard x
  tolerance?: number;
  hints: string[];
  solution: string[]; // Lösungsschritte
  difficulty: 1 | 2 | 3;
  /** Musterlösung als Code (mode self) */
  solutionCode?: string;
  lang?: string;
  /** Erklärung zur Musterlösung */
  explain?: string;
}

export type MaterialKind = 'text' | 'pdf' | 'image' | 'note';

export interface Material extends Base {
  subjectId: ID | null;
  nodeId: ID | null;
  title: string;
  kind: MaterialKind;
  text: string; // extrahierter oder eingegebener Text (Grundlage für Suche & Assistent)
  mime?: string;
  size?: number;
  hasBlob?: boolean; // Originaldatei liegt im Blob-Speicher
  sourceNote?: string; // z. B. "Schulbuch S. 42"
  /** Originalseite, die Claude mitgeliefert hat (Pfad relativ zur App). */
  remote?: string;
  order?: number;
}

/** Lernstand pro Frage – angelehnt an Fahrschul-Apps: 0 = neu/falsch, 1 = 1× richtig, 2+ = gelernt */
export interface QuestionStat extends Base {
  attempts: number;
  correct: number;
  streak: number;
  box: number;
  last: number;
  lastCorrect: boolean;
}

export interface NodeProgress extends Base {
  readBlocks: string[];
  completed: boolean;
  lastVisited: number;
  lastBlock?: string;
  /** Bei diesem Satz hat das Vorlesen aufgehört. Fehlt, wenn das Kapitel nie oder bis zum Schluss gehört wurde. */
  satz?: string;
}

export type EventType = 'answer' | 'card' | 'lesson' | 'section' | 'exercise' | 'exam' | 'quest' | 'time' | 'listen' | 'bonus';

/** Lernereignis. XP, Serien, Statistiken und Aufgaben werden aus dem Ereignis-Log berechnet. */
export interface LearnEvent extends Base {
  ts: number;
  type: EventType;
  xp: number;
  nodeId?: ID;
  subjectId?: ID;
  correct?: boolean;
  seconds?: number;
  meta?: Record<string, any>;
}

export interface ExamResult extends Base {
  ts: number;
  title: string;
  scopeIds: ID[];
  questionIds: ID[];
  answers: Record<ID, any>;
  results: Record<ID, boolean>;
  points: number;
  maxPoints: number;
  percent: number;
  passed: boolean;
  durationSec: number;
  timeLimitMin: number;
}

export type QuizMode = 'mixed' | 'new' | 'mistakes' | 'all';
export interface QuizConfig {
  mode: QuizMode;
  diff: number; // 0 = alle
  count: number;
}

/** Angefangene Quiz-Runde. Liegt nur auf diesem Gerät, damit es nach einer Unterbrechung an derselben Stelle weitergeht. */
export interface OffeneRunde {
  id: 'runde';
  ts: number;
  nr: string; // steht in der Adresse, solange die Runde läuft
  scope: string;
  cfg: QuizConfig;
  fragen: ID[];
  platz: number;
  /** Gemischte Antworten je Frage, damit A, B und C stehen bleiben */
  reihenfolge: Record<ID, number[]>;
  antwort?: any;
  /** Gesetzt, wenn die Frage schon geprüft ist */
  urteil?: { ok: boolean; note?: string };
  ergebnisse: { frage: ID; ok: boolean; given: any; retry: boolean }[];
  neuSicher: number;
}

/** Angefangene Prüfung, ebenfalls nur auf diesem Gerät. */
export interface OffenePruefung {
  id: 'pruefung';
  ts: number;
  von: string | null; // Auswahl, mit der die Prüfungsseite geöffnet wurde
  scopes: string[];
  anzahl: number;
  minuten: number;
  fragen: ID[];
  platz: number;
  antworten: Record<ID, any>;
  markiert: ID[];
  benutzt: number; // verbrauchte Zeit in ms
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: { kind: 'material' | 'lesson'; id: ID; title: string; snippet?: string }[];
  generated?: { questions?: Partial<Question>[]; cards?: { front: string; back: string }[] };
  offline?: boolean;
  ts: number;
}

export interface Settings {
  name: string;
  dailyGoal: number; // XP
  newCardsPerDay: number;
  nurSchule: boolean; // „Kurz üben“ auf der Startseite mischt nur Schulfächer
  sound: boolean;
  reduceMotion: boolean;
  ttsRate: number;
  /** Natürliche Stimme (Kennung aus lib/stimmen.ts) oder „geraet“ für die Stimme des Geräts. */
  vorleser: string;
  ttsVoice: string | null;
  ttsVoiceEn: string | null;
  ttsAutoNext: boolean; // nach Lektionsende mit nächstem Kapitel weiter
  ttsFollow: boolean; // mitscrollen
  ttsWakeLock: boolean;
  aiKey: string;
  aiModel: string;
  syncUrl: string;
  syncToken: string;
  examPassPercent: number;
}

export interface LastPosition {
  route: string;
  label: string;
  sub?: string;
  nodeId?: ID;
  ts: number;
}

export interface Profile extends Base {
  onboarded: boolean;
  settings: Settings;
  achievements: Record<string, number>;
  questsClaimed: Record<string, number>;
  lastPosition?: LastPosition;
  installedPacks: Record<string, number>;
  chat: ChatMessage[];
  lastSync?: number;
}

export interface Tombstone extends Base {
  collection: CollectionName;
}

export type CollectionName =
  | 'subjects'
  | 'nodes'
  | 'questions'
  | 'cards'
  | 'exercises'
  | 'materials'
  | 'qstats'
  | 'progress'
  | 'events'
  | 'exams';

export interface Collections {
  subjects: Record<ID, Subject>;
  nodes: Record<ID, TopicNode>;
  questions: Record<ID, Question>;
  cards: Record<ID, Card>;
  exercises: Record<ID, Exercise>;
  materials: Record<ID, Material>;
  qstats: Record<ID, QuestionStat>;
  progress: Record<ID, NodeProgress>;
  events: Record<ID, LearnEvent>;
  exams: Record<ID, ExamResult>;
}

export const COLLECTIONS: CollectionName[] = [
  'subjects',
  'nodes',
  'questions',
  'cards',
  'exercises',
  'materials',
  'qstats',
  'progress',
  'events',
  'exams',
];

/** Inhaltspaket (Bibliothek / Beispieldaten). */
export interface ContentPack {
  id: string;
  version: number;
  subject: Omit<Subject, 'createdAt' | 'updatedAt' | 'order'>;
  nodes: Omit<TopicNode, 'createdAt' | 'updatedAt'>[];
  questions: Omit<Question, 'createdAt' | 'updatedAt'>[];
  cards: Omit<Card, 'createdAt' | 'updatedAt' | 'srs'>[];
  exercises: Omit<Exercise, 'createdAt' | 'updatedAt'>[];
  /** Originalseiten (Fotos, PDFs), neben der App abgelegt */
  pages?: Omit<Material, 'createdAt' | 'updatedAt'>[];
}
