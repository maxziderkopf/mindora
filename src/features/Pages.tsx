// Originalseiten lesen: eine Seite nach der anderen, mit Vergrößern. Fotos und PDFs.
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, ZoomIn, ZoomOut } from 'lucide-react';
import { state, updateSettings, useStore } from '../lib/store';
import { back, navigate, useRoute } from '../lib/router';
import { PAGE_ERROR, downloadPages, loadPage, normCode, pagesFor, type PageError } from '../lib/pages';
import { Empty, TopBar } from '../components/ui';
import type { Material } from '../lib/types';

async function openPdf(blob: Blob) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs.getDocument({ data: await blob.arrayBuffer() }).promise;
}

/** Eingabe des Seiten-Codes (steht auf dem PC in seiten-schluessel.txt). */
export function PageKeyForm({ onSaved }: { onSaved?: () => void }) {
  const [code, setCode] = useState('');
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        updateSettings({ pageKey: normCode(code) });
        onSaved?.();
        void downloadPages();
      }}
    >
      <input className="input" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-label="Seiten-Code" value={code} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" onChange={(e) => setCode(e.target.value)} />
      <button className="btn primary block" disabled={normCode(code).length < 8}>Freischalten</button>
    </form>
  );
}

function PageImage({ m, sub, zoom, onCount }: { m: Material; sub: number; zoom: number; onCount: (n: number) => void }) {
  const app = useStore();
  const [url, setUrl] = useState<string | null>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [error, setError] = useState<PageError | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const code = app.profile.settings.pageKey;

  useEffect(() => {
    let alive = true;
    let u: string | null = null;
    let doc: any = null;
    setUrl(null);
    setPdf(null);
    setError(null);
    (async () => {
      const r = await loadPage(m);
      if (!alive) return;
      if (typeof r === 'string') return setError(r);
      if (m.kind === 'pdf') {
        doc = await openPdf(r).catch(() => null);
        if (!alive) return void doc?.destroy();
        if (!doc) return setError('fehlt');
        onCount(doc.numPages);
        setPdf(doc);
      } else {
        u = URL.createObjectURL(r);
        onCount(1);
        setUrl(u);
      }
    })();
    return () => {
      alive = false;
      if (u) URL.revokeObjectURL(u);
      doc?.destroy();
    };
  }, [m.id, code]);

  useEffect(() => {
    if (!pdf || !canvas.current) return;
    let task: any;
    let alive = true;
    pdf.getPage(Math.min(sub + 1, pdf.numPages)).then((page: any) => {
      if (!alive || !canvas.current) return;
      const vp = page.getViewport({ scale: 2.2 });
      canvas.current.width = vp.width;
      canvas.current.height = vp.height;
      task = page.render({ canvas: canvas.current, viewport: vp });
      task.promise.catch(() => {});
    });
    return () => {
      alive = false;
      task?.cancel();
    };
  }, [pdf, sub]);

  if (error)
    return (
      <div className="page narrow">
        <Empty icon="book" title={error === 'code-fehlt' || error === 'code-falsch' ? 'Seiten freischalten' : 'Seite nicht da'} text={PAGE_ERROR[error]} />
        {(error === 'code-fehlt' || error === 'code-falsch') && (
          <div className="card stack">
            <div className="row small"><KeyRound size={18} color="var(--accent)" /><span className="grow">Der Code steht auf deinem PC im Mindora-Ordner in der Datei <b>seiten-schluessel.txt</b>. Du gibst ihn nur einmal ein.</span></div>
            <PageKeyForm />
          </div>
        )}
      </div>
    );
  if (!url && !pdf) return <div className="empty"><span className="typing"><i /><i /><i /></span></div>;
  const style = { width: `${zoom * 100}%` };
  return url ? <img src={url} alt={m.title} style={style} /> : <canvas ref={canvas} style={style} aria-label={m.title} />;
}

export function PagesPage({ id }: { id: string }) {
  const app = useStore();
  const route = useRoute();
  const node = app.nodes[id];
  const start = route.query.get('m');
  const { pages } = node ? pagesFor(id) : { pages: [] };
  const [pos, setPos] = useState({ i: Math.max(0, pages.findIndex((p) => p.id === start)), sub: 0 });
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [zoom, setZoom] = useState(1);
  const box = useRef<HTMLDivElement>(null);
  const i = Math.min(pos.i, pages.length - 1);
  const m = pages[i];
  const subs = m ? counts[m.id] ?? 1 : 1;
  const hasNext = pos.sub < subs - 1 || i < pages.length - 1;
  const hasPrev = pos.sub > 0 || i > 0;
  const go = (d: 1 | -1) => {
    if (d > 0 ? !hasNext : !hasPrev) return;
    const sub = pos.sub + d;
    if (sub >= 0 && sub < subs) setPos({ i, sub });
    else setPos({ i: i + d, sub: d < 0 ? (counts[pages[i - 1].id] ?? 1) - 1 : 0 });
    setZoom(1);
    box.current?.scrollTo(0, 0);
  };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input')) return;
      if (e.key === 'ArrowRight') goRef.current(1);
      if (e.key === 'ArrowLeft') goRef.current(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const zurueck = () => back(node ? `/topic/${id}` : '/subjects');

  if (!m)
    return (
      <>
        <TopBar title="Originalseiten" onClose={zurueck} />
        <div className="page narrow"><Empty icon="book" title="Noch keine Originalseiten" text="Schick Claude deine Seiten mit /mindora. Dann erscheinen sie hier zum Nachlesen." action={node && <button className="btn" onClick={() => navigate(`/topic/${id}`)}>Zurück</button>} /></div>
      </>
    );
  return (
    <div className="reader">
      <TopBar
        title={m.title}
        sub={`${pages.length > 1 ? `Seite ${i + 1} von ${pages.length}` : state.nodes[id].title}${subs > 1 ? ` · Blatt ${pos.sub + 1} von ${subs}` : ''}`}
        onClose={zurueck}
      />
      <div className="reader-body" ref={box} onDoubleClick={() => setZoom(zoom > 1 ? 1 : 2)}>
        <PageImage key={m.id} m={m} sub={pos.sub} zoom={zoom} onCount={(n) => setCounts((c) => (c[m.id] === n ? c : { ...c, [m.id]: n }))} />
      </div>
      <div className="reader-bar">
        <button className="btn" disabled={!hasPrev} onClick={() => go(-1)} aria-label="Vorige Seite"><ArrowLeft size={20} /></button>
        <button className="iconbtn" aria-label="Verkleinern" disabled={zoom <= 1} onClick={() => setZoom(Math.max(1, zoom - 0.5))}><ZoomOut size={20} /></button>
        <span className="small muted" style={{ minWidth: 46, textAlign: 'center' }}>{Math.round(zoom * 100)} %</span>
        <button className="iconbtn" aria-label="Vergrößern" disabled={zoom >= 3} onClick={() => setZoom(Math.min(3, zoom + 0.5))}><ZoomIn size={20} /></button>
        <button className="btn primary" disabled={!hasNext} onClick={() => go(1)} aria-label="Nächste Seite"><ArrowRight size={20} /></button>
      </div>
    </div>
  );
}
