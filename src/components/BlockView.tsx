// Darstellung eines Lektionsblocks. Sätze werden als <span data-seg> ausgegeben, damit die
// Vorlesefunktion den gerade gesprochenen Satz hervorheben kann.
import { useEffect, useState } from 'react';
import { AlertTriangle, BookMarked, ChevronDown, Info, Lightbulb, ListChecks, Sparkles, Volume2 } from 'lucide-react';
import type { Block } from '../lib/types';
import { splitSentences } from '../lib/text';
import { getBlob } from '../lib/db';
import { CodeView, Inline, Tex } from './RichText';
import { Visual } from '../visuals';

function Sentences({ blockId, text, start = 0 }: { blockId: string; text: string; start?: number }) {
  let i = start;
  const paragraphs = text.split(/\n+/).filter((p) => p.trim());
  return (
    <>
      {paragraphs.map((p, pi) => (
        <p key={pi}>
          {splitSentences(p).map((s) => {
            const id = `${blockId}~${i++}`;
            return (
              <span key={id} className="seg" data-seg={id}>
                <Inline text={s} />{' '}
              </span>
            );
          })}
        </p>
      ))}
    </>
  );
}

/** Zeichnungen enthalten nur Grafik: Skripte und Ereignis-Attribute werden sicherheitshalber entfernt (nur in Tags, nie im Text). */
function safeSvg(svg: string) {
  return svg.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]*>/g, (tag) =>
    tag
      .replace(/[\s/]on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|xlink:href)\s*=\s*("|')\s*javascript:[^"']*\2/gi, ''),
  );
}

const CALLOUT_ICON = { merke: BookMarked, tipp: Lightbulb, achtung: AlertTriangle, info: Info };
const CALLOUT_TITLE = { merke: 'Merke', tipp: 'Tipp', achtung: 'Achtung', info: 'Info' };

export function BlockImage({ src, caption }: { src: string; caption?: string }) {
  const direkt = /^(data:|https?:|\.?\/)/.test(src);
  const [gespeichert, setGespeichert] = useState<string | null>(null);
  const url = direkt ? src : gespeichert;
  useEffect(() => {
    if (direkt) return;
    let weg = false;
    let obj: string | null = null;
    getBlob(src).then((b) => {
      if (!b || weg) return;
      obj = URL.createObjectURL(b);
      setGespeichert(obj);
    });
    return () => {
      weg = true;
      setGespeichert(null);
      if (obj) URL.revokeObjectURL(obj);
    };
  }, [src]);
  return (
    <figure>
      {url ? <img src={url} alt={caption ?? ''} loading="lazy" /> : <div className="visual muted small">Bild wird geladen …</div>}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function BlockView({ block: b, onPlay, onExpand, expanded }: { block: Block; onPlay?: (blockId: string) => void; onExpand?: (blockId: string, open: boolean) => void; expanded?: boolean }) {
  const tools = onPlay && b.type !== 'visual' && b.type !== 'code' && (
    <div className="blk-tools">
      <button className="iconbtn sm filled" title="Diesen Abschnitt vorlesen" aria-label="Abschnitt vorlesen" onClick={() => onPlay(b.id)}>
        <Volume2 size={15} />
      </button>
    </div>
  );
  switch (b.type) {
    case 'heading':
      return (
        <h2 className="blk" id={`blk-${b.id}`} data-block={b.id}>
          <span className="seg" data-seg={`${b.id}~0`}>
            <Inline text={b.text} />
          </span>
        </h2>
      );
    case 'text':
      return (
        <div className="blk text" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <Sentences blockId={b.id} text={b.text} />
        </div>
      );
    case 'callout': {
      const Ic = CALLOUT_ICON[b.tone];
      return (
        <div className={`blk callout ${b.tone}`} id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <Ic className="callout-icon" size={20} />
          <div className="grow">
            <div className="callout-title">{b.title ?? CALLOUT_TITLE[b.tone]}</div>
            <Sentences blockId={b.id} text={b.text} />
          </div>
        </div>
      );
    }
    case 'example':
      return (
        <div className="blk example" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <div className="example-head">
            <Sparkles size={16} /> Beispiel{b.title ? `: ${b.title}` : ''}
          </div>
          <div className="example-body">
            <Sentences blockId={b.id} text={b.text} />
          </div>
        </div>
      );
    case 'deeper':
      return (
        <details className="blk deeper" id={`blk-${b.id}`} data-block={b.id} open={expanded} onToggle={(e) => onExpand?.(b.id, (e.target as HTMLDetailsElement).open)}>
          <summary>
            <ChevronDown size={16} /> {b.title ?? 'Ausführlichere Erklärung'}
          </summary>
          <div className="deeper-body">
            <Sentences blockId={b.id} text={b.text} />
          </div>
        </details>
      );
    case 'steps':
      return (
        <div className="blk" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          {b.title && <h3 style={{ marginBottom: 10 }}>{b.title}</h3>}
          <ol className="steps">
            {b.items.map((it, i) => (
              <li key={i}>
                <span className="seg" data-seg={`${b.id}~${i}`}>
                  <Inline text={it} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'list':
      return (
        <div className="blk" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <ul className="bullets">
            {b.items.map((it, i) => (
              <li key={i}>
                <span className="seg" data-seg={`${b.id}~${i}`}>
                  <Inline text={it} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'summary':
      return (
        <div className="blk summary" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <h3>
            <ListChecks size={18} /> Zusammenfassung
          </h3>
          <ul className="bullets">
            {b.items.map((it, i) => (
              <li key={i}>
                <span className="seg" data-seg={`${b.id}~${i}`}>
                  <Inline text={it} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'formula':
      return (
        <div className="blk formula" id={`blk-${b.id}`} data-block={b.id}>
          {tools}
          <div className="seg" data-seg={`${b.id}~0`}>
            <Tex tex={b.tex} display />
          </div>
          {b.caption && <div className="caption"><Inline text={b.caption} /></div>}
        </div>
      );
    case 'code':
      return (
        <div className="blk" id={`blk-${b.id}`} data-block={b.id}>
          <CodeView code={b.code} lang={b.lang} caption={b.caption} />
        </div>
      );
    case 'visual':
      return (
        <div className="blk" id={`blk-${b.id}`} data-block={b.id}>
          <Visual name={b.visual} params={b.params} />
          {b.caption && (
            <div className="caption small muted center" style={{ marginTop: 6 }}>
              <span className="seg" data-seg={`${b.id}~0`}>
                <Inline text={b.caption} />
              </span>
            </div>
          )}
        </div>
      );
    case 'svg':
      return (
        <figure className="blk zeichnung" id={`blk-${b.id}`} data-block={b.id}>
          <div className="zeichnung-bild" dangerouslySetInnerHTML={{ __html: safeSvg(b.svg) }} />
          {b.caption && (
            <figcaption>
              <span className="seg" data-seg={`${b.id}~0`}>
                <Inline text={b.caption} />
              </span>
            </figcaption>
          )}
        </figure>
      );
    case 'image':
      return (
        <div className="blk" id={`blk-${b.id}`} data-block={b.id}>
          <BlockImage src={b.src} caption={b.caption} />
        </div>
      );
  }
}
