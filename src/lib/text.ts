// Textwerkzeuge: Inline-Markup, Satztrennung und Umwandlung in sprechbaren Text.
// Inline-Markup: **fett**, *kursiv*, ==markiert==, `code`, $Formel$

export type InlineToken =
  | { t: 'text'; v: string }
  | { t: 'bold'; v: string }
  | { t: 'italic'; v: string }
  | { t: 'mark'; v: string }
  | { t: 'code'; v: string }
  | { t: 'math'; v: string };

/** Formeln haben am Rand kein Leerzeichen, sonst würde aus „5 $ und 10 $“ eine Formel. */
const FORMEL_ODER_CODE = /(?<!\d)\$[^$\s](?:[^$]*[^$\s])?\$(?!\d)|`[^`]+`/;
/** Kursiv nur um ganze Wörter: „2*3*4“ bleibt eine Rechnung. */
const HERVORHEBUNG = /\*\*[^*]+\*\*|==[^=]+==|(?<![\p{L}\p{N}*])\*[^*\s](?:[^*]*[^*\s])?\*(?![\p{L}\p{N}*])/u;
const INLINE_RE = new RegExp(`(${FORMEL_ODER_CODE.source}|${HERVORHEBUNG.source})`, 'gu');

export function tokenizeInline(s: string): InlineToken[] {
  const out: InlineToken[] = [];
  let last = 0;
  for (const m of s.matchAll(INLINE_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push({ t: 'text', v: s.slice(last, idx) });
    const tok = m[0];
    if (tok.startsWith('$')) out.push({ t: 'math', v: tok.slice(1, -1) });
    else if (tok.startsWith('`')) out.push({ t: 'code', v: tok.slice(1, -1) });
    else if (tok.startsWith('**')) out.push({ t: 'bold', v: tok.slice(2, -2) });
    else if (tok.startsWith('==')) out.push({ t: 'mark', v: tok.slice(2, -2) });
    else out.push({ t: 'italic', v: tok.slice(1, -1) });
    last = idx + tok.length;
  }
  if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
  return out;
}

const ABBREVIATIONS = ['z. B.', 'z.B.', 'd. h.', 'd.h.', 'u. a.', 'u.a.', 'bzw.', 'ca.', 'vgl.', 'evtl.', 'ggf.', 'usw.', 'etc.', 'Nr.', 'S.', 'Abb.', 'bspw.', 'i. d. R.', 'e.g.', 'i.e.', 'Mr.', 'Mrs.', 'Dr.', 'vs.', 'inkl.', 'max.', 'min.'];

/** Teilt einen Absatz in Sätze, ohne Formeln, Code oder Abkürzungen zu zerschneiden. */
export function splitSentences(text: string): string[] {
  const protectedSpans: string[] = [];
  let s = text.replace(new RegExp(FORMEL_ODER_CODE.source, 'g'), (m) => {
    protectedSpans.push(m);
    return `\u0000${protectedSpans.length - 1}\u0000`;
  });
  ABBREVIATIONS.forEach((abbr, i) => {
    s = s.split(abbr).join(`\u0001${i}\u0001`);
  });
  // Dezimalzahlen und Ordinalzahlen schützen: "3.5", "1. Schritt" am Satzanfang bleibt
  s = s.replace(/(\d)\.(\d)/g, '$1\u0002$2');
  const parts = s.split(/(?<=[.!?…])\s+(?=[A-ZÄÖÜ0-9„"(\u0000*=])/);
  return parts
    .map((p) =>
      p
        .replace(/\u0002/g, '.')
        .replace(/\u0001(\d+)\u0001/g, (_, i) => ABBREVIATIONS[+i])
        .replace(/\u0000(\d+)\u0000/g, (_, i) => protectedSpans[+i])
        .trim(),
    )
    .filter(Boolean);
}

// ---------- Formeln vorlesen ----------

const GREEK: Record<string, string> = {
  alpha: 'Alpha', beta: 'Beta', gamma: 'Gamma', delta: 'Delta', Delta: 'Delta', epsilon: 'Epsilon', lambda: 'Lambda',
  mu: 'Mü', pi: 'Pi', rho: 'Rho', sigma: 'Sigma', Sigma: 'Summe', tau: 'Tau', phi: 'Phi', omega: 'Omega', Omega: 'Ohm', theta: 'Theta', varphi: 'Phi',
  sin: 'Sinus', cos: 'Kosinus', tan: 'Tangens', ln: 'Logarithmus naturalis', log: 'Logarithmus', lim: 'Limes', int: 'Integral', sum: 'Summe',
  in: 'Element von', cup: 'vereinigt mit', cap: 'geschnitten mit', emptyset: 'leere Menge', Rightarrow: 'daraus folgt', angle: 'Winkel',
};

/** Wandelt LaTeX bzw. einfache Formeln in gesprochenes Deutsch um ("x hoch 2"). */
export function mathToSpeech(tex: string, lang = 'de'): string {
  tex = tex.replace(/\\(?:Huge|huge|LARGE|Large|large|normalsize|small|footnotesize|scriptsize|tiny|displaystyle|textstyle)(?![a-zA-Z])/g, ' ');
  if (lang.startsWith('en')) return tex.replace(/[\\{}$^_]/g, ' ').replace(/\s+/g, ' ');
  let s = ` ${tex} `;
  const rep = (re: RegExp, by: string | ((...a: string[]) => string)) => {
    s = s.replace(re, by as any);
  };
  rep(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, (_m, inner) => ` ( ${inner.replace(/\\\\/g, ' , ').replace(/&/g, ' ')} ) `);
  rep(/\\left|\\right/g, '');
  rep(/\\quad|\\qquad|\\,|\\;|\\!/g, ' ');
  rep(/\{,\}/g, ',');
  rep(/\\mid/g, ' , ');
  rep(/\\bar\{([^{}]*)\}/g, ' nicht $1 ');
  rep(/\\(?:dots|ldots|cdots)/g, ' und so weiter ');
  rep(/°/g, ' Grad ');
  rep(/\\%/g, ' Prozent ');
  for (let i = 0; i < 4; i++) {
    rep(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 durch $2 ');
    rep(/\\sqrt\{([^{}]*)\}/g, ' Wurzel aus $1 ');
    rep(/\\vec\{([^{}]*)\}/g, ' Vektor $1 ');
    rep(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, ' $1 ');
    rep(/\\int_\{?([^{}\s]*)\}?\^\{?([^{}\s]*)\}?/g, ' Integral von $1 bis $2 über ');
    rep(/\\sum_\{([^{}]*)\}\^\{([^{}]*)\}/g, ' Summe von $1 bis $2 über ');
    rep(/\\lim_\{([^{}]*)\}/g, ' Limes für $1 ');
  }
  rep(/\^\{?2\}?(?![0-9])/g, ' Quadrat ');
  rep(/\^\{?3\}?(?![0-9])/g, ' hoch drei ');
  rep(/\^\{([^{}]*)\}/g, ' hoch $1 ');
  rep(/\^(\S)/g, ' hoch $1 ');
  rep(/_\{([^{}]*)\}/g, ' $1 ');
  rep(/_(\S)/g, ' $1 ');
  rep(/''\s*\(/g, ' zwei Strich von (');
  rep(/'\s*\(/g, ' Strich von (');
  rep(/([a-zA-Z])\(([^()]*)\)/g, '$1 von $2');
  rep(/\\to|→|\\rightarrow/g, ' gegen ');
  rep(/\\infty|∞/g, ' unendlich ');
  rep(/\\cdot|\\times|·|×/g, ' mal ');
  rep(/\\approx|≈/g, ' ungefähr ');
  rep(/\\neq|≠/g, ' ungleich ');
  rep(/\\leq?|≤/g, ' kleiner gleich ');
  rep(/\\geq?|≥/g, ' größer gleich ');
  rep(/\\Rightarrow|⇒/g, ' daraus folgt ');
  rep(/\\pm|±/g, ' plus minus ');
  rep(/\\Delta\s*/g, ' Delta ');
  rep(/\\([a-zA-Z]+)/g, (_m, name) => ` ${GREEK[name] ?? name} `);
  rep(/=/g, ' gleich ');
  rep(/\+/g, ' plus ');
  rep(/(\s|^)-(\s|\d|[a-z])/g, '$1 minus $2');
  rep(/\//g, ' durch ');
  rep(/</g, ' kleiner als ');
  rep(/>/g, ' größer als ');
  rep(/[{}\\$]/g, ' ');
  rep(/(\d)\.(\d)/g, '$1,$2');
  return s.replace(/\s+/g, ' ').trim();
}

/** Flaggen nennt eine Vorlesestimme beim Namen („Flagge: Frankreich“) und verrät so die Antwort. */
const FLAGGE = /[\u{1F1E6}-\u{1F1FF}]{2}|\u{1F3F4}[\u{E0060}-\u{E007F}]+/gu;

/** Entfernt Inline-Markup und wandelt Formeln in Sprache um. */
export function toSpeech(text: string, lang = 'de'): string {
  return tokenizeInline(text)
    .map((t) => (t.t === 'math' ? mathToSpeech(t.v, lang) : t.t === 'code' ? t.v.replace(/[_(){};]/g, ' ') : t.v))
    .join('')
    .replace(FLAGGE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Reiner Anzeigetext ohne Markup (für Vorschauen und Suche). */
export function plain(text: string): string {
  return tokenizeInline(text)
    .map((t) => t.v)
    .join('');
}

export function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
}
