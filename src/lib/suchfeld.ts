// Suchfeld: findet Fächer, Themen und Kapitel schon beim Tippen. Groß und klein, Akzente, ß und Bindestriche sind egal.
// Gesucht wird in den Titeln und in jeder Zeile der Kapitel. Was dort nicht steht, zählt auch von Karten und Fragen des Kapitels.
import { FUELLWOERTER, fettes, findeStelle, richtigeAntwort, textVon, type Stelle } from './stelle';
import { archivedIds, childrenOf, lessonOrder, memo, nodePath, state } from './store';
import { plain } from './text';
import type { Block, Card, ID, Question, Subject, TopicNode } from './types';

/** So viele Treffer stehen höchstens in der Liste, mit so vielen Zeichen Text (zwei bis drei Zeilen). */
const HOECHSTENS = 30;
const ZEICHEN = 90;

export interface Treffer {
  id: ID;
  fach: Subject;
  titel: string;
  /** Fach und Thema */
  wo: string;
  /** Die passende Zeile. Fehlt, wenn schon der Titel passt. */
  text?: string;
  adresse: string;
}

// ---------- Suchwörter ----------

/** Buchstaben mit Akzent, nach Grundbuchstaben sortiert: a → äàáâ … */
const AKZENTE: Record<string, string> = { s: 'ß' };
for (let c = 0xc0; c < 0x180; c++) {
  const [grund, akzent] = String.fromCharCode(c).normalize('NFD').toLowerCase();
  if (akzent) AKZENTE[grund] = (AKZENTE[grund] ?? '') + String.fromCharCode(c);
}

/** „cafe“ findet „Café“, „strasse“ findet „Straße“, „email“ findet „E-Mail“. Ein oder zwei Buchstaben zählen nur am Wortanfang. */
function muster(wort: string): RegExp {
  const zeichen = wort.normalize('NFD').toLowerCase().replace(/ß/g, 'ss').replace(/[\p{M}-]/gu, '').match(/ss|./gu) ?? [];
  const kern = zeichen.map((z) => (z === 'ss' ? '(?:ss|ß)' : AKZENTE[z] ? `[${z}${AKZENTE[z]}]` : z.replace(/[\\^$.*+?()[\]{}|]/, '\\$&'))).join('-?');
  return new RegExp((zeichen.length < 3 ? '(?<![\\p{L}\\p{N}])' : '') + kern, 'giu');
}

interface Wort {
  ganz: RegExp;
  /** Ohne Endung: „Metaphern“ findet auch „Metapher“. */
  stamm?: RegExp;
}

interface Gesucht {
  woerter: Wort[];
  /** „was“, „ist“, „die“ … müssen nicht vorkommen, entscheiden aber zwischen gleich guten Treffern. */
  fuellwoerter: Wort[];
}

function zerlege(eingabe: string): Gesucht {
  const alle = eingabe.normalize('NFC').match(/[\p{L}\p{N}]+(?:[^\s\p{L}\p{N}]+[\p{L}\p{N}]+)*/gu) ?? [];
  const wort = (w: string): Wort => {
    const stamm = w.replace(/(?<=.{4})(en|er|es|em|e|n|s)$/i, '');
    return { ganz: muster(w), stamm: stamm === w ? undefined : muster(stamm) };
  };
  const fuellt = (w: string) => FUELLWOERTER.has(w.toLowerCase());
  return alle.every(fuellt) ? { woerter: alle.map(wort), fuellwoerter: [] } : { woerter: alle.filter((w) => !fuellt(w)).map(wort), fuellwoerter: alle.filter(fuellt).map(wort) };
}

const marke = ({ woerter }: Gesucht) => new RegExp(`(${woerter.flatMap((w) => [w.ganz, w.stamm]).filter((m) => !!m).map((m) => m.source).join('|')})`, 'giu');

const BUCHSTABE = /[\p{L}\p{N}]/u;

/** 4 = ganzes Wort (4,5 ganz vorn, dort stehen die Erklärungen), 3 = Wortanfang, 1 = mitten im Wort, 0 = kommt nicht vor */
function passt(text: string, wort: RegExp): number {
  let beste = 0;
  for (const m of text.matchAll(wort)) {
    const danach = text[m.index + m[0].length] ?? '';
    beste = Math.max(beste, BUCHSTABE.test(text[m.index - 1] ?? '') ? 1 : BUCHSTABE.test(danach) ? 3 : m.index ? 4 : 4.5);
    if (beste >= 4) break;
  }
  return beste;
}

function guete(text: string, wort: Wort): number {
  const ganz = passt(text, wort.ganz);
  return ganz >= 4 || !wort.stamm ? ganz : Math.max(ganz, 0.6 * passt(text, wort.stamm));
}

// ---------- Zeilen zum Durchsuchen ----------

interface Zeile {
  text: string;
  fett: string;
  gewicht: number;
  stelle: () => Stelle | undefined;
}

const zeile = (text: string, stelle: Zeile['stelle'], gewicht = 1): Zeile => ({
  text: plain(text).replace(/\\[a-zA-Z]+|[{}]/g, ' ').replace(/\s+/g, ' ').trim(),
  fett: fettes(text),
  gewicht,
  stelle,
});

/** Jeder Text wird nur einmal aufbereitet, solange er sich nicht ändert. */
const fertig = new WeakMap<object, Zeile[]>();
function einmal(quelle: object, baue: () => Zeile[]): Zeile[] {
  let z = fertig.get(quelle);
  if (!z) fertig.set(quelle, (z = baue().filter((x) => x.text)));
  return z;
}

/** „**el agua** – das Wasser“ */
const VOKABEL = /^\*\*[^*]+\*\*.* – /;

function zeilenImBlock(b: Block, fremdsprache: boolean): Zeile[] {
  const hier = () => ({ block: b.id });
  // Vokabeln zählen doppelt: Zu „helfen“ steht „ayudar“ gleich nach den Titeln, nicht irgendein Satz
  if ('items' in b) return [...('title' in b && b.title ? [zeile(b.title, hier)] : []), ...b.items.map((t, i) => zeile(t, () => ({ block: b.id, zeile: i }), fremdsprache && VOKABEL.test(t) ? 2 : 1))];
  // Ein Wort in einer Zeichnung erklärt weniger als ein Satz
  if (b.type === 'svg') return [...b.svg.replace(/<\/?tspan[^>]*>/g, ' ').split(/<[^>]*>/), b.caption ?? ''].map((t) => zeile(t, hier, 0.6));
  return (b.type === 'heading' ? b.text : textVon(b)).split('\n').map((t) => zeile(t, hier));
}

const zeilenVon = (n: TopicNode) => einmal(n.blocks, () => n.blocks.flatMap((b) => zeilenImBlock(b, !/^de/.test(state.subjects[n.subjectId]?.lang ?? 'de'))));

const kartenUndFragen = memo(() => {
  const je = new Map<ID, (Card | Question)[]>();
  for (const x of [...Object.values(state.cards), ...Object.values(state.questions)]) je.set(x.nodeId, [...(je.get(x.nodeId) ?? []), x]);
  return je;
});

const beilagenVon = (n: TopicNode) =>
  (kartenUndFragen().get(n.id) ?? []).flatMap((x) =>
    einmal(x, () => {
      const q = 'front' in x ? ({ type: 'input', prompt: x.front, answers: [x.back] } as Partial<Question> as Question) : x;
      const text = [q.prompt, richtigeAntwort(q) && `→ ${richtigeAntwort(q)}`, q.explanation].filter(Boolean).join(' ');
      return [zeile(text, () => findeStelle(state.nodes[x.nodeId]?.blocks ?? [], q), 0.5)];
    }),
  );

// ---------- Suchen ----------

interface Fund {
  /** So viele der Suchwörter kommen vor */
  gefunden: number;
  punkte: number;
  /** Fehlt, wenn schon der Titel passt */
  zeile?: Zeile;
}

const summe = (zahlen: number[]) => zahlen.reduce((a, b) => a + b, 0);
/** Bei gleich guten Zeilen gewinnt die kürzere. */
const kurz = (text: string) => 20 / (20 + text.length);
const besser = (a?: Fund, b?: Fund) => (!a || (b && (b.gefunden > a.gefunden || (b.gefunden === a.gefunden && b.punkte > a.punkte))) ? b : a);

/** Der Titel zählt am meisten. Wörter aus Fach und Thema zählen mit, sind allein aber noch kein Treffer: „spanisch trinken“. */
function fundIn(titel: string, umgebung: string, { woerter, fuellwoerter }: Gesucht, zeilen: () => Zeile[] = () => [], beilagen = zeilen): Fund | undefined {
  const punkte = (text: string, g: number[]) => summe(g) + 0.1 * summe(fuellwoerter.map((w) => guete(text, w))) + kurz(text);
  const imTitel = woerter.map((w) => guete(titel, w));
  const da = woerter.map((w, i) => imTitel[i] || guete(umgebung, w));
  const beste = (liste: Zeile[]): Fund | undefined => {
    let fund: Fund | undefined;
    let zahl = 0;
    for (const z of liste) {
      const g = woerter.map((w) => guete(z.text, w));
      if (!summe(g)) continue;
      const gefunden = g.filter((x, i) => x || da[i]).length;
      zahl = gefunden > (fund?.gefunden ?? 0) ? 1 : gefunden === fund?.gefunden ? zahl + 1 : zahl;
      fund = besser(fund, { gefunden, punkte: z.gewicht * (punkte(z.text, g) + (z.fett && woerter.some((w) => guete(z.fett, w)) ? 0.5 : 0)), zeile: z });
    }
    // Ein Kapitel, in dem es oft vorkommt, steht weiter oben
    return fund && { ...fund, punkte: fund.punkte + Math.min(1, fund.zeile!.gewicht) * Math.min(3, Math.log2(zahl)) };
  };
  let fund = besser(summe(imTitel) ? { gefunden: da.filter(Boolean).length, punkte: 3 * punkte(titel, imTitel) } : undefined, beste(zeilen()));
  if ((fund?.gefunden ?? 0) < woerter.length) fund = besser(fund, beste(beilagen()));
  return fund;
}

const umgebungVon = (n: TopicNode) => [state.subjects[n.subjectId]?.name, ...nodePath(n.id).slice(0, -1).map((x) => x.title)];
const fundImKapitel = (n: TopicNode, gesucht: Gesucht) => fundIn(n.title, umgebungVon(n).join(' '), gesucht, () => zeilenVon(n), () => beilagenVon(n));

/** Kurze Zeilen stehen ganz da, damit man die Vokabel samt Übersetzung sieht. Aus langen kommt der Teil rund um das Wort. */
function ausschnitt(text: string, wort: RegExp): string {
  if (text.length <= ZEICHEN + 10) return text;
  const platz = text.search(wort);
  const davor = Math.min(platz - 25, text.length - ZEICHEN);
  const ab = platz > 45 ? Math.min(text.indexOf(' ', davor), text.lastIndexOf(' ', platz)) + 1 : 0;
  const ende = text.length > ab + ZEICHEN ? text.lastIndexOf(' ', ab + ZEICHEN) : text.length;
  return `${ab ? '… ' : ''}${text.slice(ab, ende)}${ende < text.length ? ' …' : ''}`;
}

/** Gibt nichts zurück, solange weniger als zwei Zeichen dastehen. */
export function suche(eingabe: string): { treffer: Treffer[]; gesamt: number; marke: RegExp } | null {
  const gesucht = zerlege(eingabe);
  if (eingabe.trim().length < 2 || !gesucht.woerter.length) return null;
  const m = marke(gesucht);
  const archiv = archivedIds();
  const anhang = `?${new URLSearchParams({ suche: eingabe.trim() })}`;
  const funde = Object.values(state.subjects)
    .sort((a, b) => a.order - b.order)
    .flatMap((fach) => [
      { fund: fundIn(fach.name, '', gesucht), fach, n: undefined as TopicNode | undefined },
      ...lessonOrder(fach.id).map((n) => ({ fund: fundImKapitel(n, gesucht), fach, n })),
    ])
    .filter((x): x is typeof x & { fund: Fund } => !!x.fund);
  const meiste = Math.max(...funde.map((x) => x.fund.gefunden));
  const imArchiv = (n?: TopicNode) => Number(!!n && archiv.has(n.id));
  const passend = funde.filter((x) => x.fund.gefunden === meiste).sort((a, b) => imArchiv(a.n) - imArchiv(b.n) || b.fund.punkte - a.fund.punkte);
  return {
    gesamt: passend.length,
    marke: m,
    treffer: passend.slice(0, HOECHSTENS).map(({ fund, fach, n }) => {
      if (!n) return { id: fach.id, fach, titel: fach.name, wo: 'Fach', adresse: `/subject/${fach.id}${anhang}` };
      const kapitel = childrenOf(fach.id, n.id).length;
      const wo = [...umgebungVon(n), kapitel && `${kapitel} Kapitel`, imArchiv(n) && 'im Archiv'].filter(Boolean).join(' · ');
      return { id: n.id, fach, titel: n.title, wo, text: fund.zeile && ausschnitt(fund.zeile.text, m), adresse: `/${n.blocks.length ? 'learn' : 'topic'}/${n.id}${anhang}` };
    }),
  };
}

/** Die Stelle im Kapitel, die in der Trefferliste steht. Passt schon der Titel, beginnt das Kapitel ganz normal. */
export function fundstelle(id: ID, eingabe: string): { stelle: Stelle; marke: RegExp } | undefined {
  const gesucht = zerlege(eingabe);
  const stelle = gesucht.woerter.length ? fundImKapitel(state.nodes[id], gesucht)?.zeile?.stelle() : undefined;
  return stelle && { stelle, marke: marke(gesucht) };
}
