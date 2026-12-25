// Originalseiten lesen: eine Seite nach der anderen, zum Zoomen und Schieben. Fotos und PDFs.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, ZoomIn, ZoomOut } from 'lucide-react';
import { state, useStore } from '../lib/store';
import { back, navigate, useRoute } from '../lib/router';
import { PAGE_ERROR, loadPage, pagesFor, type PageError } from '../lib/pages';
import { MAX_ZOOM, zoomFlaeche, type Zoomer } from '../lib/zoom';
import { Empty, TopBar } from '../components/ui';
import type { Material } from '../lib/types';

async function openPdf(blob: Blob) {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs.getDocument({ data: await blob.arrayBuffer() }).promise;
}

interface PageImageProps {
  m: Material;
  sub: number;
  zoomer: RefObject<Zoomer | null>;
  onZoom: (z: number) => void;
  onCount: (n: number) => void;
}

function PageImage({ m, sub, zoomer, onZoom, onCount }: PageImageProps) {
  const [url, setUrl] = useState<string | null>(null);
  const [pdf, setPdf] = useState<any>(null);
  const [error, setError] = useState<PageError | null>(null);
  const [blatt, setBlatt] = useState<{ verhaeltnis: number } | null>(null); // Höhe : Breite, für jedes geladene Blatt neu
  const flaeche = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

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
  }, [m.id]);

  useEffect(() => {
    if (!pdf || !canvas.current) return;
    let task: any;
    let alive = true;
    pdf.getPage(Math.min(sub + 1, pdf.numPages)).then((page: any) => {
      if (!alive || !canvas.current) return;
      const vp = page.getViewport({ scale: 2.2 });
      canvas.current.width = vp.width;
      canvas.current.height = vp.height;
      setBlatt({ verhaeltnis: vp.height / vp.width });
      task = page.render({ canvas: canvas.current, viewport: vp });
      task.promise.catch(() => {});
    });
    return () => {
      alive = false;
      task?.cancel();
    };
  }, [pdf, sub]);

  useLayoutEffect(() => {
    const bild = img.current ?? canvas.current;
    if (!blatt || !bild || !flaeche.current) return;
    const z = zoomFlaeche(flaeche.current, bild, blatt.verhaeltnis, onZoom);
    zoomer.current = z;
    return () => {
      z.ende();
      zoomer.current = null;
    };
  }, [blatt]);

  if (error)
    return (
      <div className="page narrow">
        <Empty icon="book" title="Seite nicht da" text={PAGE_ERROR[error]} />
      </div>
    );
  if (!url && !pdf) return <div className="empty"><span className="typing"><i /><i /><i /></span></div>;
  const style = blatt ? undefined : ({ visibility: 'hidden' } as const);
  return (
    <div className="reader-flaeche" ref={flaeche}>
      {url ? (
        <img ref={img} src={url} alt={m.title} style={style} onLoad={(e) => setBlatt({ verhaeltnis: e.currentTarget.naturalHeight / e.currentTarget.naturalWidth })} />
      ) : (
        <canvas ref={canvas} style={style} aria-label={m.title} />
      )}
    </div>
  );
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
  const zoomer = useRef<Zoomer | null>(null);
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
  };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input')) return;
      if (e.key === 'ArrowRight') goRef.current(1);
      if (e.key === 'ArrowLeft') goRef.current(-1);
      const hoch = { ArrowUp: 80, ArrowDown: -80, PageUp: 500, PageDown: -500 }[e.key];
      if (hoch) zoomer.current?.schieben(0, hoch);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // Hier zoomt die Seite selbst. Ein Browser-Zoom, der noch von woanders offen ist, ließe sich hier nicht mehr schließen.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (!meta) return;
    const vorher = meta.content;
    meta.content = `${vorher}, maximum-scale=1`;
    return () => void (meta.content = vorher);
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
      <div className="reader-body">
        <PageImage key={m.id} m={m} sub={pos.sub} zoomer={zoomer} onZoom={setZoom} onCount={(n) => setCounts((c) => (c[m.id] === n ? c : { ...c, [m.id]: n }))} />
      </div>
      <div className="reader-bar">
        <button className="btn" disabled={!hasPrev} onClick={() => go(-1)} aria-label="Vorige Seite"><ArrowLeft size={20} /></button>
        <button className="iconbtn" aria-label="Verkleinern" disabled={zoom <= 1} onClick={() => zoomer.current?.stufe(-1)}><ZoomOut size={20} /></button>
        <span className="small muted" style={{ minWidth: 46, textAlign: 'center' }}>{Math.round(zoom * 100)} %</span>
        <button className="iconbtn" aria-label="Vergrößern" disabled={zoom >= MAX_ZOOM} onClick={() => zoomer.current?.stufe(1)}><ZoomIn size={20} /></button>
        <button className="btn primary" disabled={!hasNext} onClick={() => go(1)} aria-label="Nächste Seite"><ArrowRight size={20} /></button>
      </div>
    </div>
  );
}
