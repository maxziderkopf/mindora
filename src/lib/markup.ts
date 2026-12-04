// Einfache Lern-Auszeichnungssprache für den Editor (angelehnt an Markdown) ⇄ Blöcke.
//
//   # Überschrift
//   Normaler Absatz (Leerzeile trennt Absätze)
//   > Merke: Text            (auch: > Tipp:, > Achtung:, > Info:)
//   ! Beispiel: Titel        danach Zeilen bis zur Leerzeile
//   + Ausführlich: Titel     danach Zeilen bis zur Leerzeile (aufklappbar)
//   - Punkt                  Aufzählung
//   1. Schritt               Schritt-für-Schritt-Anleitung
//   = Zusammenfassung        danach "- Punkte"
//   $$ f(x) = x^2 $$         Formel
//   ```java  …  ```          Code
//   [grafik:function-plot fn="x^2" ]   interaktive Grafik
//   [bild:<material-id> Bildunterschrift]
import type { Block, CalloutTone } from './types';

const bid = () => Math.random().toString(36).slice(2, 10);

function parseAttrs(s: string): Record<string, any> {
  const out: Record<string, any> = {};
  for (const m of s.matchAll(/(\w+)=(?:"([^"]*)"|(\S+))/g)) {
    const raw = m[2] ?? m[3];
    const num = Number(raw);
    out[m[1]] = raw === 'true' ? true : raw === 'false' ? false : raw !== '' && Number.isFinite(num) && /^-?[\d.]+$/.test(raw) ? num : raw;
  }
  return out;
}

const TONES: Record<string, CalloutTone> = { merke: 'merke', tipp: 'tipp', tip: 'tipp', achtung: 'achtung', warnung: 'achtung', info: 'info', hinweis: 'info' };

export function parseMarkup(src: string): Block[] {
  const lines = src.replace(/\r/g, '').split('\n');
  const blocks: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) blocks.push({ id: bid(), type: 'text', text: para.join(' ').trim() });
    para = [];
  };
  let i = 0;
  const takeUntilBlank = () => {
    const out: string[] = [];
    while (i < lines.length && lines[i].trim() !== '') out.push(lines[i++]);
    return out;
  };
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) {
      flush();
      i++;
      continue;
    }
    if (t.startsWith('```') || t.startsWith('~~~')) {
      flush();
      const fence = t.slice(0, 3);
      // Kopfzeile: ```sprache Bildunterschrift   – ~~~zeichnung erzeugt eine Zeichnung (SVG)
      const head = t.slice(3).trim();
      const lang = head.split(/\s+/)[0] || 'text';
      const caption = head.slice(lang.length).trim() || undefined;
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) code.push(lines[i++]);
      i++;
      if (lang === 'zeichnung') blocks.push({ id: bid(), type: 'svg', svg: code.join('\n'), caption });
      else blocks.push({ id: bid(), type: 'code', lang, code: code.join('\n'), caption });
      continue;
    }
    if (t.startsWith('$$')) {
      flush();
      let tex = t.slice(2);
      while (!tex.trim().endsWith('$$') && i + 1 < lines.length) tex += ' ' + lines[++i].trim();
      i++;
      const [formula, caption] = tex.replace(/\$\$\s*$/, '').split('||');
      blocks.push({ id: bid(), type: 'formula', tex: formula.trim(), caption: caption?.trim() || undefined });
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = t.match(/^#{1,3}\s+(.*)/))) {
      flush();
      blocks.push({ id: bid(), type: 'heading', text: m[1] });
      i++;
      continue;
    }
    if ((m = t.match(/^>\s*(\w+):\s*(.*)/)) && TONES[m[1].toLowerCase()]) {
      flush();
      i++;
      const rest = takeUntilBlank().map((l) => l.replace(/^>\s?/, ''));
      blocks.push({ id: bid(), type: 'callout', tone: TONES[m[1].toLowerCase()], text: [m[2], ...rest].join('\n').trim() });
      continue;
    }
    if ((m = t.match(/^!\s*Beispiel:?\s*(.*)/i))) {
      flush();
      i++;
      blocks.push({ id: bid(), type: 'example', title: m[1] || undefined, text: takeUntilBlank().join('\n') });
      continue;
    }
    if ((m = t.match(/^\+\s*Ausf(?:ü|ue)hrlich:?\s*(.*)/i))) {
      flush();
      i++;
      blocks.push({ id: bid(), type: 'deeper', title: m[1] || undefined, text: takeUntilBlank().join('\n') });
      continue;
    }
    if (/^=\s*Zusammenfassung/i.test(t)) {
      flush();
      i++;
      const items = takeUntilBlank().map((l) => l.replace(/^\s*[-*•]\s*/, ''));
      blocks.push({ id: bid(), type: 'summary', items });
      continue;
    }
    if ((m = t.match(/^\[(?:grafik|visual):([\w-]+)\s*(.*)\]$/i))) {
      flush();
      const attrs = parseAttrs(m[2]);
      const caption = attrs.caption;
      delete attrs.caption;
      blocks.push({ id: bid(), type: 'visual', visual: m[1], params: attrs, caption });
      i++;
      continue;
    }
    if ((m = t.match(/^\[(?:bild|image):(\S+)\s*(.*)\]$/i))) {
      flush();
      blocks.push({ id: bid(), type: 'image', src: m[1], caption: m[2] || undefined });
      i++;
      continue;
    }
    if (/^\s*[-*•]\s+/.test(line)) {
      flush();
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*•]\s+/, ''));
      blocks.push({ id: bid(), type: 'list', items });
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      flush();
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      blocks.push({ id: bid(), type: 'steps', items });
      continue;
    }
    para.push(t);
    i++;
  }
  flush();
  return blocks;
}

function attrsToString(p: Record<string, any> = {}) {
  return Object.entries(p)
    .map(([k, v]) => (typeof v === 'string' && /[\s"]/.test(v) ? `${k}="${v.replace(/"/g, "'")}"` : typeof v === 'object' ? `${k}="${JSON.stringify(v).replace(/"/g, "'")}"` : `${k}=${v}`))
    .join(' ');
}

const TONE_NAMES: Record<CalloutTone, string> = { merke: 'Merke', tipp: 'Tipp', achtung: 'Achtung', info: 'Info' };

export function blocksToMarkup(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'heading':
          return `# ${b.text}`;
        case 'text':
          return b.text;
        case 'callout':
          return `> ${TONE_NAMES[b.tone]}: ${b.text}`;
        case 'example':
          return `! Beispiel: ${b.title ?? ''}\n${b.text}`;
        case 'deeper':
          return `+ Ausführlich: ${b.title ?? ''}\n${b.text}`;
        case 'steps':
          return b.items.map((it, i) => `${i + 1}. ${it}`).join('\n');
        case 'list':
          return b.items.map((it) => `- ${it}`).join('\n');
        case 'summary':
          return `= Zusammenfassung\n${b.items.map((it) => `- ${it}`).join('\n')}`;
        case 'formula':
          return `$$ ${b.tex}${b.caption ? ' || ' + b.caption : ''} $$`;
        case 'code':
          return '```' + b.lang + (b.caption ? ' ' + b.caption : '') + '\n' + b.code + '\n```';
        case 'svg':
          return '~~~zeichnung' + (b.caption ? ' ' + b.caption : '') + '\n' + b.svg + '\n~~~';
        case 'visual':
          return `[grafik:${b.visual} ${attrsToString({ ...b.params, ...(b.caption ? { caption: b.caption } : {}) })}]`;
        case 'image':
          return `[bild:${b.src} ${b.caption ?? ''}]`;
      }
    })
    .join('\n\n');
}

/** Wandelt freien Text (z. B. aus einem PDF) in Lektionsblöcke um – mit Überschriften-Erkennung. */
export function textToBlocks(text: string): Block[] {
  const paragraphs = text
    .replace(/\r/g, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);
  return paragraphs.map((p) => {
    const isHeading = p.length < 70 && !/[.!?:,;]$/.test(p) && p.split(' ').length <= 9;
    return isHeading ? { id: bid(), type: 'heading', text: p } : { id: bid(), type: 'text', text: p };
  });
}
