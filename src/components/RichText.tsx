// Darstellung von Inline-Markup, Formeln (KaTeX), Code und einfachem Markdown (Assistent).
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { memo, useMemo, type ReactNode } from 'react';
import { tokenizeInline } from '../lib/text';

export const Tex = memo(function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false, output: 'html' });
    } catch {
      return tex;
    }
  }, [tex, display]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
});

export function Inline({ text }: { text: string }) {
  const toks = useMemo(() => tokenizeInline(text), [text]);
  return (
    <>
      {toks.map((t, i) => {
        switch (t.t) {
          case 'text':
            return <span key={i}>{t.v}</span>;
          case 'bold':
            return <strong key={i}>{t.v}</strong>;
          case 'italic':
            return <em key={i}>{t.v}</em>;
          case 'mark':
            return <mark key={i}>{t.v}</mark>;
          case 'code':
            return <code key={i}>{t.v}</code>;
          case 'math':
            return <Tex key={i} tex={t.v} />;
        }
      })}
    </>
  );
}

/** Mehrzeiliger Text mit Inline-Markup (Zeilenumbrüche bleiben erhalten). */
export function RichText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((l, i) => (
        <span key={i}>
          <Inline text={l} />
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </>
  );
}

// ---------- Syntax-Hervorhebung (leichtgewichtig) ----------

const KEYWORDS: Record<string, string[]> = {
  common: ['if', 'else', 'for', 'while', 'return', 'break', 'continue', 'true', 'false', 'null', 'new', 'class', 'public', 'private', 'protected', 'static', 'void', 'import', 'from', 'def', 'in', 'and', 'or', 'not', 'None', 'True', 'False', 'elif', 'print', 'const', 'let', 'var', 'function', 'struct', 'using', 'namespace', 'include', 'try', 'catch', 'except', 'finally', 'throw', 'this', 'self', 'extends', 'implements', 'interface', 'switch', 'case', 'do', 'lambda', 'with', 'as', 'pass', 'nullptr', 'delete', 'std', 'cout', 'cin', 'endl', 'range', 'len'],
  sql: ['SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'DISTINCT', 'ASC', 'DESC', 'LIMIT', 'INT', 'VARCHAR', 'DATE', 'IS', 'LIKE', 'IN'],
};
const TYPES = ['int', 'double', 'float', 'char', 'boolean', 'bool', 'String', 'string', 'long', 'auto', 'List', 'ArrayList', 'vector', 'str', 'list', 'dict'];

export function highlight(line: string, lang: string): ReactNode[] {
  const kw = new Set(lang === 'sql' ? KEYWORDS.sql.concat(KEYWORDS.sql.map((k) => k.toLowerCase())) : KEYWORDS.common);
  const re = /(\/\/.*$|#(?!include).*$|--.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d+(?:\.\d+)?\b|#include|\b[A-Za-z_]\w*\b(?=\s*\()|\b[A-Za-z_]\w*\b)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  const isComment = (s: string) => (s.startsWith('//') || (s.startsWith('#') && lang === 'python') || (s.startsWith('--') && lang === 'sql'));
  while ((m = re.exec(line))) {
    const s = m[0];
    if (m.index > last) out.push(line.slice(last, m.index));
    let cls = '';
    if (isComment(s)) cls = 'tok-c';
    else if (s.startsWith('#') && lang !== 'python') cls = s === '#include' ? 'tok-k' : '';
    else if (s.startsWith('"') || s.startsWith("'")) cls = 'tok-s';
    else if (/^\d/.test(s)) cls = 'tok-n';
    else if (kw.has(s)) cls = 'tok-k';
    else if (TYPES.includes(s)) cls = 'tok-t';
    else if (/^[A-Za-z_]/.test(s) && line.slice(m.index + s.length).trimStart().startsWith('(')) cls = 'tok-f';
    if (s.startsWith('-') && !isComment(s)) cls = '';
    out.push(cls ? <span key={i++} className={cls}>{s}</span> : s);
    last = m.index + s.length;
    if (cls === 'tok-c') {
      last = line.length;
      break;
    }
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function CodeView({ code, lang, highlightLine, caption }: { code: string; lang: string; highlightLine?: number; caption?: string }) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <div className="codeblock">
      <div className="codeblock-head">
        <span>{lang}</span>
        <button
          className="link tiny"
          onClick={() => navigator.clipboard?.writeText(code)}
          title="Code kopieren"
        >
          Kopieren
        </button>
      </div>
      <pre>
        {lines.map((l, i) => (
          <span key={i} className={`ln ${highlightLine === i + 1 ? 'hl' : ''}`}>
            <span className="ln-no">{i + 1}</span>
            {highlight(l, lang)}
            {'\n'}
          </span>
        ))}
      </pre>
      {caption && <div className="caption small muted" style={{ padding: '0 14px 10px' }}>{caption}</div>}
    </div>
  );
}

// ---------- Mini-Markdown für Assistenten-Antworten ----------

export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.replace(/\r/g, '').split('\n');
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (l.startsWith('```')) {
      const lang = l.slice(3).trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push(<CodeView key={k++} code={code.join('\n')} lang={lang || 'code'} />);
      continue;
    }
    if (/^\$\$/.test(l.trim())) {
      let tex = l.trim().slice(2);
      while (!tex.trim().endsWith('$$') && i + 1 < lines.length) tex += ' ' + lines[++i];
      i++;
      blocks.push(
        <div key={k++} className="formula" style={{ margin: '8px 0' }}>
          <Tex tex={tex.replace(/\$\$\s*$/, '')} display />
        </div>,
      );
      continue;
    }
    const h = l.match(/^#{1,4}\s+(.*)/);
    if (h) {
      blocks.push(<h2 key={k++}><Inline text={h[1]} /></h2>);
      i++;
      continue;
    }
    if (/^\s*[-*•]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ''));
      blocks.push(<ul key={k++}>{items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      blocks.push(<ol key={k++}>{items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ol>);
      continue;
    }
    if (l.startsWith('>')) {
      const q: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(<blockquote key={k++}><Inline text={q.join(' ')} /></blockquote>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\s*[-*•]\s|\s*\d+[.)]\s|>|\$\$)/.test(lines[i])) para.push(lines[i++]);
    blocks.push(<p key={k++}><Inline text={para.join(' ').replace(/^_(.*)_$/, '*$1*')} /></p>);
  }
  return <>{blocks}</>;
}
