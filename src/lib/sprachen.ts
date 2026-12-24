// Zerlegt gemischte Vorlesesätze („la bebida – das Getränk“) in deutsche und spanische Stücke,
// damit scripts/stimmen.mjs jedes Stück von der passenden Stimme sprechen lassen kann.
import type { ContentPack } from './types';

type Sprache = 'de' | 'es';

export interface Teil {
  lang: Sprache;
  text: string;
  /** Pause danach: im Satzfluss keine, nach Komma kurz, an Gedankenstrich, Gleichheitszeichen, Doppelpunkt … lang. */
  pause: 'fluss' | 'komma' | 'trenner';
}

export type Wortlisten = Record<Sprache, Set<string>>;

const WORT = /\p{L}[\p{L}\p{M}’']*/gu;
/** Wörter, die eindeutig zu einer Sprache gehören – auch einzeln mitten im anderen Text. */
const SICHER: Wortlisten = {
  de: new Set(
    'der die das den dem des ein eine einen einem einer und oder aber nicht kein keine ist sind war wird werden wurde heißt bedeutet steht stehen ich du er sie wir ihr man mich dich sich mir dir uns mit ohne von vom zu zum zur bei beim für auf am im aus nach vor über unter um durch wie was wer wo wenn falls dann als auch nur noch schon sehr viel mehr immer nie so also ebenso da dort etwa etwas war gar sogar klar paar ja nein bitte danke etw jdn jdm jds pl beispiel merke tipp achtung info zusammenfassung schritt bild wort wörter form formen satz artikel akzent einzahl mehrzahl plural singular infinitiv verb nomen person personen'.split(' '),
  ),
  es: new Set(
    'el la los las un una unos unas y o pero no sí si son está están soy eres muy más menos que qué quién cómo dónde cuándo con sin del al por para mi tu su mis tus sus me te lo le les hay ser estar haber tener tengo tienes tiene hacer ir poder querer'.split(' '),
  ),
};

const woerter = (s: string) => (s.toLowerCase().match(WORT) ?? []) as string[];

/** Wörter beider Sprachen aus den Vokabelkarten (🇪🇸 … / 🇩🇪 …, dazu Beispielsätze „spanisch – deutsch“). */
export function wortlisten(karten: Pick<ContentPack['cards'][number], 'front' | 'back'>[]): Wortlisten {
  const l: Wortlisten = { de: new Set(), es: new Set() };
  const ohneKlammern = (s: string) => s.replace(/\([^)]*\)/g, ' '); // meist deutsche Hinweise: (Infinitiv: haber), (irr.)
  for (const seite of karten.flatMap((c) => [c.front, c.back])) {
    const [erste, ...rest] = seite.split('\n');
    const flagge = erste.match(/^(🇪🇸|🇩🇪)\s*(.*)$/u);
    if (!flagge) continue;
    for (const w of woerter(ohneKlammern(flagge[2]))) l[flagge[1] === '🇪🇸' ? 'es' : 'de'].add(w);
    for (const zeile of rest) {
      const [es, de, mehr] = ohneKlammern(zeile).split(' – ');
      if (!de || mehr) continue;
      woerter(es).forEach((w) => l.es.add(w));
      woerter(de).forEach((w) => l.de.add(w));
    }
  }
  return l;
}

/** Wie schlecht passt das Wort zur Sprache? 0 = passt oder unklar. */
function kosten(wort: string, l: Wortlisten): Record<Sprache, number> {
  const w = wort.toLowerCase();
  if (/[äöüß]/.test(w)) return { de: 0, es: 5 };
  if (/[ñáíóú]/.test(w)) return { de: 5, es: 0 };
  const gross = wort !== w;
  if (w.length === 1) return { de: 0, es: 0 };
  const sicher = { de: SICHER.de.has(w), es: SICHER.es.has(w) };
  if (sicher.de !== sicher.es) return sicher.de ? { de: 0, es: 5 } : { de: 4, es: 0 };
  const bekannt = { de: l.de.has(w), es: l.es.has(w) };
  if (bekannt.de !== bekannt.es) return bekannt.de ? { de: 0, es: 3 } : { de: 3, es: 0 };
  if (bekannt.de) return { de: 0, es: 0 };
  // Unbekannt: nach der Schreibweise. Spanische Wörter enden nie auf b, c, f, g, h, k, m, p, t, w, x
  if (/(?:ción|ciones|que|dad|mente|iendo|ando)$/.test(w) || (!gross && /é/.test(w))) return { de: 2.5, es: 0 };
  if (/[bcfghkmptwx]$|sch|ck|tz|w/.test(w)) return { de: 0, es: 2.5 };
  if (gross || /en$/.test(w)) return { de: 0, es: 1 };
  if (/(?:[^b]ar|ir)$/.test(w)) return { de: 2, es: 0 };
  if (/(?:a|o|as|[^l]os)$/.test(w)) return { de: 1.2, es: 0 };
  return { de: 0, es: 0.5 };
}

const TRENNER = /[–—=:→;.!?…()]/;

/** Macht aus Kurzformen und Zeichen etwas, das eine Stimme nicht buchstabiert. */
function hoerbar(text: string, lang: Sprache): string {
  let t = text
    .replace(/\((\p{L}+)\)(?=\p{L})/gu, '$1') // (hinein)legen
    .replace(/(?<=\p{L})\((\p{L}+)\)/gu, '$1') // Freund(in)
    .replace(/^[\s–—=]*\(([^)]*)\)/, '$1 ') // (Lebensmittel) einkaufen
    .replace(/\s*[()/|→]\s*/g, ', ');
  if (lang === 'de')
    t = t
      .replace(/\betw\./g, 'etwas').replace(/\bjdm\b\.?/g, 'jemandem').replace(/\bjdn\b\.?/g, 'jemanden').replace(/\bjds\b\.?/g, 'jemandes')
      .replace(/\bpl\./g, 'Plural').replace(/\birr\./g, 'unregelmäßig')
      .replace(/^\s*=\s*/, '').replace(/\s=\s/g, ' heißt ').replace(/\+/g, 'plus');
  else t = t.replace(/(\p{L}+)o, -a(?!\p{L})/gu, '$1o, $1a').replace(/\s=\s/g, ', ');
  return t
    .replace(/[„“”"»«]/g, ' ')
    .replace(/([.!?])\s*[–—]\s/g, '$1 ')
    .replace(/^[\s–—\-,;:=.+…]+/, '')
    .replace(/[\s–—\-,;=+…]+$/, '') // der Doppelpunkt bleibt: „Beispiel:“ klingt dann wie eine Ankündigung
    .replace(/\s+([,.;:!?])/g, '$1').replace(/,\s*([.;:!?])/g, '$1').replace(/,(?:\s*,)+/g, ',').replace(/\s+/g, ' ')
    .trim();
}

/** Teilt einen Satz in Stücke je Sprache. */
export function teile(satz: string, l: Wortlisten): Teil[] {
  // Schreibhinweise wie (-ie-), (c-qu), (f.) stehen am Bildschirm, vorgelesen verwirren sie nur
  const s = satz.replace(/\s*\((?:-?\p{Ll}{1,3}-\p{Ll}{0,3}|[fm]\.|irr\.)\)/gu, '');
  const w = [...s.matchAll(WORT)].map((m) => ({ text: m[0], von: m.index, bis: m.index + m[0].length }));
  if (!w.length) return /\d/.test(s) ? [{ lang: 'de', text: hoerbar(s, 'de'), pause: 'trenner' }] : [];
  // „volver – zurückkehren“: Steht rechts vom Strich klar Deutsch, ist links (klein geschrieben) meist das spanische Wort
  const links = s.match(/^\P{L}*\p{Ll}[^–]* – (?=[^–]*$)/u)?.[0].length ?? s.length;
  const rechtsDeutsch = w.filter((x) => x.von >= links).reduce((n, x) => n + kosten(x.text, l).es - kosten(x.text, l).de, 0) > 0.5;
  // Günstigste Folge von Sprachen: Wörter sollen passen, ein Wechsel mitten im Satzfluss ist teuer
  let weg: { summe: number; folge: Sprache[] }[] = [];
  w.forEach((x, i) => {
    const davor = s.slice(i ? w[i - 1].bis : 0, x.von);
    const wechsel = TRENNER.test(davor) ? 0.4 : /[,/+„“]/.test(davor) ? 1 : 1.4;
    const k = kosten(x.text, l);
    if (/[¿¡]/.test(davor)) k.de += 4;
    if (!i && rechtsDeutsch) k.de += 1;
    weg = (['de', 'es'] as const).map((lang, j) => {
      if (!i) return { summe: k[lang], folge: [lang] };
      const bleibt = weg[j].summe <= weg[1 - j].summe + wechsel;
      return { summe: (bleibt ? weg[j].summe : weg[1 - j].summe + wechsel) + k[lang], folge: [...weg[bleibt ? j : 1 - j].folge, lang] };
    });
  });
  const { folge } = weg[0].summe <= weg[1].summe ? weg[0] : weg[1];

  // Satzzeichen bleiben beim vorigen Stück, öffnende Zeichen gehören zum nächsten
  const out: Teil[] = [];
  let ab = 0;
  for (let i = 1; i <= w.length; i++) {
    if (i < w.length && folge[i] === folge[i - 1]) continue;
    const zwischen = s.slice(w[i - 1].bis, i < w.length ? w[i].von : undefined);
    const schnitt = i < w.length ? zwischen.search(/[\s¿¡(„+=]/) : -1;
    const bis = w[i - 1].bis + (schnitt < 0 ? zwischen.length : schnitt);
    const text = hoerbar(s.slice(ab, bis), folge[i - 1]);
    if (text) out.push({ lang: folge[i - 1], text, pause: TRENNER.test(zwischen) ? 'trenner' : /[,/]/.test(zwischen) ? 'komma' : 'fluss' });
    ab = bis;
  }
  return out;
}

/** Teilt alle Sätze einer Lektion. Was dabei eindeutig zugeordnet wurde, hilft im zweiten Durchgang bei den unklaren Stellen. */
export function lektionTeile(saetze: string[], l: Wortlisten): Teil[][] {
  const mal = new Map<string, number>(); // öfter spanisch (> 0) oder öfter deutsch (< 0)
  const spanisch = new Set<string>();
  for (const t of saetze.flatMap((s) => teile(s, l))) {
    for (const w of t.text.match(WORT) ?? []) {
      if (w !== w.toLowerCase() || l.de.has(w) || l.es.has(w) || kosten(w, l).es > 0.5) continue;
      mal.set(w, (mal.get(w) ?? 0) + (t.lang === 'es' ? 1 : -1));
      if (t.lang === 'es') spanisch.add(w);
    }
  }
  const es = new Set([...l.es, ...[...spanisch].filter((w) => mal.get(w)! >= 0)]);
  return saetze.map((s) => teile(s, { de: l.de, es }));
}
