// Kleiner, sicherer Mathe-Parser (kein eval). Wird für Funktionsplots, Antwortprüfung und
// die Kontrolle von Rechenwegen benutzt. Unterstützt implizite Multiplikation (2x, 3(x+1), x sin x).

type Node =
  | { t: 'num'; v: number }
  | { t: 'var'; n: string }
  | { t: 'un'; op: '-'; a: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { t: 'fn'; n: string; a: Node };

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  arcsin: Math.asin,
  arccos: Math.acos,
  arctan: Math.atan,
  sqrt: Math.sqrt,
  wurzel: Math.sqrt,
  ln: Math.log,
  log: Math.log10,
  lg: Math.log10,
  exp: Math.exp,
  abs: Math.abs,
  betrag: Math.abs,
};
const CONSTS: Record<string, number> = { pi: Math.PI, π: Math.PI, e: Math.E };

type Tok = { k: 'num'; v: number } | { k: 'id'; v: string } | { k: 'op'; v: string };

function normalize(src: string): string {
  return src
    .replace(/·|×|⋅/g, '*')
    .replace(/÷|:/g, '/')
    .replace(/−|–/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√/g, 'sqrt')
    .replace(/\*\*/g, '^')
    .replace(/(\d),(\d)/g, '$1.$2');
}

function tokenize(src: string): Tok[] {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const v = parseFloat(s.slice(i, j));
      if (Number.isNaN(v)) throw new Error('Zahl ungültig');
      out.push({ k: 'num', v });
      i = j;
      continue;
    }
    if (/[a-zA-Zπ_]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Zπ_0-9]/.test(s[j])) j++;
      const word = s.slice(i, j);
      out.push(...splitWord(word));
      i = j;
      continue;
    }
    if ('+-*/^()|'.includes(c)) {
      out.push({ k: 'op', v: c });
      i++;
      continue;
    }
    throw new Error(`Unbekanntes Zeichen „${c}“`);
  }
  return out;
}

/** "xsinx" → x, sin, x ; "ab" → a, b ; "pi" bleibt pi ; "x2" → x, 2 */
function splitWord(word: string): Tok[] {
  const lower = word.toLowerCase();
  if (FUNCS[lower] || CONSTS[lower]) return [{ k: 'id', v: lower }];
  const names = [...Object.keys(FUNCS), ...Object.keys(CONSTS)].sort((a, b) => b.length - a.length);
  const out: Tok[] = [];
  let i = 0;
  while (i < word.length) {
    const rest = word.slice(i).toLowerCase();
    const hit = names.find((n) => rest.startsWith(n) && n.length > 1);
    if (hit) {
      out.push({ k: 'id', v: hit });
      i += hit.length;
    } else if (/[0-9]/.test(word[i])) {
      let j = i;
      while (j < word.length && /[0-9]/.test(word[j])) j++;
      out.push({ k: 'num', v: parseFloat(word.slice(i, j)) });
      i = j;
    } else {
      out.push({ k: 'id', v: word[i] === 'π' ? 'pi' : word[i] });
      i++;
    }
  }
  return out;
}

class Parser {
  i = 0;
  constructor(private toks: Tok[]) {}
  peek() {
    return this.toks[this.i];
  }
  eat(v?: string) {
    const t = this.toks[this.i];
    if (v && (!t || t.k !== 'op' || t.v !== v)) throw new Error(`„${v}“ erwartet`);
    this.i++;
    return t;
  }
  parse(): Node {
    const n = this.expr();
    if (this.i < this.toks.length) throw new Error('Unerwartetes Zeichen am Ende');
    return n;
  }
  expr(): Node {
    let a = this.term();
    for (;;) {
      const t = this.peek();
      if (t?.k === 'op' && (t.v === '+' || t.v === '-')) {
        this.i++;
        a = { t: 'bin', op: t.v as '+' | '-', a, b: this.term() };
      } else return a;
    }
  }
  startsFactor(t?: Tok) {
    if (!t) return false;
    if (t.k === 'num' || t.k === 'id') return true;
    return t.k === 'op' && (t.v === '(' || t.v === '|');
  }
  term(): Node {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (t?.k === 'op' && (t.v === '*' || t.v === '/')) {
        this.i++;
        a = { t: 'bin', op: t.v as '*' | '/', a, b: this.unary() };
      } else if (this.startsFactor(t) && !(t?.k === 'op' && t.v === '|' && this.inAbs > 0)) {
        a = { t: 'bin', op: '*', a, b: this.power() }; // implizite Multiplikation
      } else return a;
    }
  }
  unary(): Node {
    const t = this.peek();
    if (t?.k === 'op' && t.v === '-') {
      this.i++;
      return { t: 'un', op: '-', a: this.unary() };
    }
    if (t?.k === 'op' && t.v === '+') {
      this.i++;
      return this.unary();
    }
    return this.power();
  }
  power(): Node {
    const base = this.atom();
    const t = this.peek();
    if (t?.k === 'op' && t.v === '^') {
      this.i++;
      return { t: 'bin', op: '^', a: base, b: this.unary() }; // rechtsassoziativ
    }
    return base;
  }
  inAbs = 0;
  atom(): Node {
    const t = this.eat();
    if (!t) throw new Error('Ausdruck unvollständig');
    if (t.k === 'num') return { t: 'num', v: t.v };
    if (t.k === 'id') {
      if (FUNCS[t.v]) {
        const nx = this.peek();
        if (nx?.k === 'op' && nx.v === '(') {
          this.i++;
          const a = this.expr();
          this.eat(')');
          return { t: 'fn', n: t.v, a };
        }
        return { t: 'fn', n: t.v, a: this.power() }; // sin x
      }
      return { t: 'var', n: t.v };
    }
    if (t.v === '(') {
      const a = this.expr();
      this.eat(')');
      return a;
    }
    if (t.v === '|') {
      this.inAbs++;
      const a = this.expr();
      this.inAbs--;
      this.eat('|');
      return { t: 'fn', n: 'abs', a };
    }
    throw new Error(`Unerwartet: „${t.v}“`);
  }
}

function evalNode(n: Node, vars: Record<string, number>): number {
  switch (n.t) {
    case 'num':
      return n.v;
    case 'var':
      if (n.n in vars) return vars[n.n];
      if (n.n in CONSTS) return CONSTS[n.n];
      throw new Error(`Unbekannte Variable „${n.n}“`);
    case 'un':
      return -evalNode(n.a, vars);
    case 'fn':
      return FUNCS[n.n](evalNode(n.a, vars));
    case 'bin': {
      const a = evalNode(n.a, vars);
      const b = evalNode(n.b, vars);
      switch (n.op) {
        case '+':
          return a + b;
        case '-':
          return a - b;
        case '*':
          return a * b;
        case '/':
          return a / b;
        case '^':
          return Math.pow(a, b);
      }
    }
  }
}

function collectVars(n: Node, out: Set<string>) {
  if (n.t === 'var' && !(n.n in CONSTS)) out.add(n.n);
  if (n.t === 'un' || n.t === 'fn') collectVars(n.a, out);
  if (n.t === 'bin') {
    collectVars(n.a, out);
    collectVars(n.b, out);
  }
}

export interface Compiled {
  fn: (vars?: Record<string, number>) => number;
  vars: string[];
}

/** Entfernt Präfixe wie "f'(x) =" oder "y =" und gibt den rechten Teil zurück. */
export function stripLhs(src: string): string {
  const parts = src.split('=');
  return parts[parts.length - 1].trim();
}

export function compile(src: string): Compiled {
  const ast = new Parser(tokenize(src)).parse();
  const vs = new Set<string>();
  collectVars(ast, vs);
  return { fn: (vars = {}) => evalNode(ast, vars), vars: [...vs] };
}

export function tryCompile(src: string): Compiled | null {
  try {
    return compile(src);
  } catch {
    return null;
  }
}

export function evaluate(src: string, vars: Record<string, number> = {}): number {
  return compile(src).fn(vars);
}

function close(a: number, b: number, tol = 1e-6) {
  if (!Number.isFinite(a) && !Number.isFinite(b)) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

/** Prüft, ob zwei Terme mathematisch gleich sind (numerisch an Stichproben). */
export function equivalent(a: string, b: string): boolean {
  const A = tryCompile(stripLhs(a));
  const B = tryCompile(stripLhs(b));
  if (!A || !B) return false;
  const vars = [...new Set([...A.vars, ...B.vars])];
  let compared = 0;
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let k = 0; k < 24 && compared < 10; k++) {
    const point: Record<string, number> = {};
    for (const v of vars) point[v] = rnd() * 6 - 2.3; // -2.3 … 3.7
    let x: number, y: number;
    try {
      x = A.fn(point);
      y = B.fn(point);
    } catch {
      return false;
    }
    if (Number.isNaN(x) && Number.isNaN(y)) continue;
    if (!close(x, y)) return false;
    compared++;
  }
  return compared > 0;
}

/** Prüft, ob eine Gleichung (z. B. "2x + 1 = 7") für die gegebene Belegung erfüllt ist. */
export function equationHolds(eq: string, vars: Record<string, number>): boolean | null {
  const parts = eq.split('=');
  if (parts.length !== 2) return null;
  const L = tryCompile(parts[0]);
  const R = tryCompile(parts[1]);
  if (!L || !R) return null;
  try {
    return close(L.fn(vars), R.fn(vars), 1e-6);
  } catch {
    return null;
  }
}

/** Numerische Ableitung (zentraler Differenzenquotient). */
export function derivative(f: (x: number) => number, x: number, h = 1e-4) {
  return (f(x + h) - f(x - h)) / (2 * h);
}

/** Simpson-Regel für bestimmte Integrale. */
export function integrate(f: (x: number) => number, a: number, b: number, n = 400) {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

/** Nullstellen per Vorzeichenwechsel + Bisektion. */
export function findRoots(f: (x: number) => number, a: number, b: number, steps = 800): number[] {
  const roots: number[] = [];
  const dx = (b - a) / steps;
  let x0 = a;
  let y0 = f(x0);
  for (let i = 1; i <= steps; i++) {
    const x1 = a + i * dx;
    const y1 = f(x1);
    if (Number.isFinite(y0) && Number.isFinite(y1)) {
      if (y0 === 0) roots.push(x0);
      else if (y0 * y1 < 0) {
        let lo = x0,
          hi = x1;
        for (let k = 0; k < 50; k++) {
          const m = (lo + hi) / 2;
          if (f(lo) * f(m) <= 0) hi = m;
          else lo = m;
        }
        const r = (lo + hi) / 2;
        if (Math.abs(f(r)) < 1e-3 * Math.max(1, Math.abs(y0), Math.abs(y1))) roots.push(r);
      }
    }
    x0 = x1;
    y0 = y1;
  }
  return roots.filter((r, i) => i === 0 || Math.abs(r - roots[i - 1]) > dx * 2).map((r) => Math.round(r * 1e6) / 1e6);
}

export function fmt(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '–';
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  return (Object.is(r, -0) ? 0 : r).toLocaleString('de-DE', { maximumFractionDigits: digits });
}
