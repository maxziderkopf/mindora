// Eigene Lernmaterialien: Texte, Notizen, PDFs (Text wird lokal extrahiert) und Bilder.
import { useEffect, useRef, useState } from 'react';
import { BookOpenText, FileText, Image as ImageIcon, MessageCircle, Pencil, Trash2, Upload, Wand2, Headphones } from 'lucide-react';
import { putBlob, getBlob } from '../lib/db';
import { childrenOf, remove, state, toast, uid, upsert, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { textToBlocks } from '../lib/markup';
import { tts, detectLang } from '../lib/tts';
import { splitSentences } from '../lib/text';
import type { Material, TopicNode } from '../lib/types';
import { Empty, Segmented, Sheet, TopBar, confirmDialog, relTime } from '../components/ui';

async function extractPdf(file: File, onProgress: (p: number) => void): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    let last = -1;
    let text = '';
    for (const it of content.items as any[]) {
      if (!('str' in it)) continue;
      const y = Math.round(it.transform?.[5] ?? 0);
      if (last !== -1 && Math.abs(y - last) > 2) text += '\n';
      text += it.str;
      if (it.hasEOL) text += '\n';
      last = y;
    }
    pages.push(text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n'));
    onProgress(p / doc.numPages);
  }
  return pages.join('\n\n');
}

function NodePicker({ subjectId, value, onChange }: { subjectId: string | null; value: string | null; onChange: (v: string | null) => void }) {
  if (!subjectId) return null;
  const opts: { id: string; title: string; depth: number }[] = [];
  const walk = (parent: string | null, depth: number) => {
    for (const n of childrenOf(subjectId, parent)) {
      opts.push({ id: n.id, title: n.title, depth });
      walk(n.id, depth + 1);
    }
  };
  walk(null, 0);
  return (
    <select className="select" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">— ganzes Thema —</option>
      {opts.map((o) => (
        <option key={o.id} value={o.id}>{'  '.repeat(o.depth) + (o.depth ? '└ ' : '') + o.title}</option>
      ))}
    </select>
  );
}

export function MaterialUpload({ open, onClose, subjectId: sid = null, nodeId: nid = null }: { open: boolean; onClose: () => void; subjectId?: string | null; nodeId?: string | null }) {
  const app = useStore();
  const [mode, setMode] = useState<'file' | 'text'>('file');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [source, setSource] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(sid);
  const [nodeId, setNodeId] = useState<string | null>(nid);
  const [busy, setBusy] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setSubjectId(sid);
      setNodeId(nid);
      setTitle('');
      setText('');
      setSource('');
    }
  }, [open]);

  const saveText = () => {
    const m: Partial<Material> = { id: uid(), subjectId, nodeId, title: title.trim() || 'Notiz', kind: 'note', text, sourceNote: source || undefined };
    upsert('materials', m);
    toast('Material gespeichert', 'success');
    onClose();
    navigate(`/material/${m.id}`);
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    let lastId = '';
    for (const file of Array.from(files)) {
      const id = uid();
      try {
        let kind: Material['kind'] = 'text';
        let content = '';
        if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
          kind = 'pdf';
          setBusy(`PDF wird gelesen: ${file.name}`);
          content = await extractPdf(file, (p) => setBusy(`PDF wird gelesen: ${file.name} (${Math.round(p * 100)} %)`));
          if (!content.trim()) toast('Im PDF wurde kein Text gefunden (gescanntes Dokument?). Das Original ist trotzdem gespeichert.', 'info');
        } else if (file.type.startsWith('image/')) {
          kind = 'image';
        } else {
          content = await file.text();
        }
        if (file.size < 25 * 1024 * 1024) await putBlob(id, file);
        upsert('materials', {
          id, subjectId, nodeId, title: title.trim() && files.length === 1 ? title.trim() : file.name.replace(/\.[^.]+$/, ''), kind, text: content, mime: file.type, size: file.size,
          hasBlob: file.size < 25 * 1024 * 1024, sourceNote: source || undefined,
        } as Material);
        lastId = id;
      } catch (e: any) {
        toast(`„${file.name}“ konnte nicht gelesen werden: ${e?.message ?? e}`, 'error');
      }
    }
    setBusy(null);
    if (lastId) {
      toast(files.length > 1 ? `${files.length} Dateien gespeichert` : 'Datei gespeichert', 'success');
      onClose();
      if (files.length === 1) navigate(`/material/${lastId}`);
    }
  };

  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  return (
    <Sheet open={open} onClose={onClose} title="Material hinzufügen">
      <div className="stack">
        <Segmented value={mode} onChange={setMode} options={[{ value: 'file', label: 'Datei hochladen' }, { value: 'text', label: 'Text einfügen' }]} />
        <div className="grid two">
          <div className="field">
            <label>Thema</label>
            <select className="select" value={subjectId ?? ''} onChange={(e) => { setSubjectId(e.target.value || null); setNodeId(null); }}>
              <option value="">— ohne Zuordnung —</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          {subjectId && (
            <div className="field">
              <label>Kapitel</label>
              <NodePicker subjectId={subjectId} value={nodeId} onChange={setNodeId} />
            </div>
          )}
        </div>
        <div className="field">
          <label>Titel {mode === 'file' && '(optional)'}</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={mode === 'file' ? 'Standard: Dateiname' : 'z. B. Mitschrift vom 12. März'} />
        </div>
        <div className="field">
          <label>Quelle (optional)</label>
          <input className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="z. B. Schulbuch S. 42, Arbeitsblatt, Wikipedia" />
          <span className="hint">Hilft dir und Claude, Inhalte einer verlässlichen Quelle zuzuordnen.</span>
        </div>
        {mode === 'file' ? (
          <>
            <input ref={fileRef} type="file" multiple accept=".txt,.md,.pdf,.csv,.json,image/*,text/*,application/pdf" hidden onChange={(e) => onFiles(e.target.files)} />
            <button className="card click" style={{ borderStyle: 'dashed', padding: 26, textAlign: 'center', width: '100%' }} onClick={() => fileRef.current?.click()} disabled={!!busy}>
              <Upload size={30} color="var(--accent)" />
              <div className="bold" style={{ marginTop: 8 }}>{busy ?? 'Dateien auswählen'}</div>
              <div className="tiny muted">PDF, Text, Markdown oder Bilder · alles bleibt lokal auf deinem Gerät</div>
            </button>
          </>
        ) : (
          <>
            <textarea className="textarea" style={{ minHeight: 200 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Text einfügen oder eigene Notizen schreiben …" />
            <button className="btn primary" disabled={!text.trim()} onClick={saveText}>Speichern</button>
          </>
        )}
      </div>
    </Sheet>
  );
}

export function MaterialsPage() {
  const app = useStore();
  const route = useRoute();
  const filterSubject = route.query.get('subject');
  const [upload, setUpload] = useState(false);
  const list = Object.values(app.materials)
    .filter((m) => !m.remote && (!filterSubject || m.subjectId === filterSubject))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <>
      <TopBar title="Eigenes Material" sub={filterSubject ? app.subjects[filterSubject]?.name : 'Alle Dokumente'} backTo={filterSubject ? `/subject/${filterSubject}` : '/review'} right={<button className="btn sm primary" onClick={() => setUpload(true)}><Upload size={16} /> Hinzufügen</button>} />
      <div className="page stack">
        {!list.length && <Empty icon="book" title="Noch kein Material" text="Lade Mitschriften, Arbeitsblätter, PDFs oder Fotos hoch. Claude bezieht sich auf diese Unterlagen und kann daraus Fragen erzeugen." action={<button className="btn primary" onClick={() => setUpload(true)}><Upload size={16} /> Material hinzufügen</button>} />}
        <div className="grid two">
          {list.map((m) => (
            <button key={m.id} className="card click" style={{ textAlign: 'left' }} onClick={() => navigate(`/material/${m.id}`)}>
              <div className="row">
                <div className="icon-tile" style={{ ['--c' as any]: m.kind === 'pdf' ? '#ff5c7a' : m.kind === 'image' ? '#2fd38c' : '#38bdf8' }}>
                  {m.kind === 'image' ? <ImageIcon size={22} /> : m.kind === 'pdf' ? <FileText size={22} /> : <BookOpenText size={22} />}
                </div>
                <div className="grow">
                  <div className="bold ellipsis">{m.title}</div>
                  <div className="tiny muted ellipsis">
                    {m.subjectId ? app.subjects[m.subjectId]?.name : 'ohne Fach'}{m.nodeId ? ` › ${app.nodes[m.nodeId]?.title}` : ''} · {relTime(m.updatedAt)}
                  </div>
                </div>
              </div>
              {m.text && <p className="small muted" style={{ marginTop: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{m.text.slice(0, 240)}</p>}
            </button>
          ))}
        </div>
      </div>
      <MaterialUpload open={upload} onClose={() => setUpload(false)} subjectId={filterSubject} />
    </>
  );
}

export function MaterialView({ id }: { id: string }) {
  const app = useStore();
  const m = app.materials[id];
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [toLesson, setToLesson] = useState(false);
  useEffect(() => {
    if (!m?.hasBlob) return;
    let url: string | null = null;
    getBlob(id).then((b) => {
      if (b) {
        url = URL.createObjectURL(b);
        setBlobUrl(url);
      }
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  if (!m) return <><TopBar title="Material" /><div className="page"><Empty title="Material nicht gefunden" /></div></>;
  const listen = () => {
    const segs = m.text
      .split(/\n\s*\n|\n/)
      .flatMap((p, pi) => splitSentences(p.trim()).map((s, si) => ({ id: `${pi}-${si}`, speak: s, display: s, blockId: `p${pi}`, lang: detectLang(s) })))
      .filter((s) => s.speak);
    if (!segs.length) return toast('Kein Text zum Vorlesen vorhanden.', 'info');
    tts.load({ id: `mat-${m.id}`, title: m.title, subtitle: 'Material', route: `/material/${m.id}`, lang: 'de-DE', segments: segs });
  };
  return (
    <>
      <TopBar
        title={m.title}
        sub={`${m.kind.toUpperCase()}${m.sourceNote ? ' · Quelle: ' + m.sourceNote : ''}`}
        backTo={m.nodeId ? `/topic/${m.nodeId}?tab=materials` : '/materials'}
        right={
          <>
            <button className="iconbtn" aria-label="Bearbeiten" onClick={() => { setText(m.text); setTitle(m.title); setEditing(true); }}><Pencil size={18} /></button>
            <button className="iconbtn" aria-label="Löschen" onClick={async () => { if (await confirmDialog(`„${m.title}“ löschen?`, { danger: true, ok: 'Löschen' })) { remove('materials', [m.id]); navigate('/materials'); } }}><Trash2 size={18} /></button>
          </>
        }
      />
      <div className="page narrow stack-lg">
        <div className="row wrap">
          {m.text.trim() && <button className="btn" onClick={listen}><Headphones size={16} /> Vorlesen</button>}
          <button className="btn" onClick={() => navigate(`/assistant?material=${m.id}`)}><MessageCircle size={16} /> Claude fragen</button>
          {m.text.trim() && <button className="btn" onClick={() => setToLesson(true)}><Wand2 size={16} /> Als Lektion übernehmen</button>}
        </div>
        {m.kind === 'image' && blobUrl && <img src={blobUrl} alt={m.title} style={{ maxWidth: '100%', borderRadius: 16, border: '1px solid var(--border)' }} />}
        {m.kind === 'image' && (
          <div className="callout info small"><div>Bild in Lektionen einbinden: <code>[bild:{m.id} {m.title}]</code></div></div>
        )}
        {m.kind === 'pdf' && blobUrl && (
          <a className="btn sm" href={blobUrl} target="_blank" rel="noreferrer" style={{ alignSelf: 'flex-start' }}><FileText size={15} /> Original-PDF öffnen</a>
        )}
        {m.text.trim() ? (
          <div className="card" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{m.text}</div>
        ) : m.kind !== 'image' ? (
          <p className="muted">Kein Text vorhanden.</p>
        ) : null}
      </div>
      <Sheet open={editing} onClose={() => setEditing(false)} title="Material bearbeiten">
        <div className="stack">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="textarea" style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn ghost" onClick={() => setEditing(false)}>Abbrechen</button>
            <button className="btn primary" onClick={() => { upsert('materials', { ...m, title, text }); setEditing(false); }}>Speichern</button>
          </div>
        </div>
      </Sheet>
      <ToLessonSheet open={toLesson} onClose={() => setToLesson(false)} material={m} />
    </>
  );
}

function ToLessonSheet({ open, onClose, material }: { open: boolean; onClose: () => void; material: Material }) {
  const app = useStore();
  const [subjectId, setSubjectId] = useState<string | null>(material.subjectId);
  const [nodeId, setNodeId] = useState<string | null>(material.nodeId);
  const create = () => {
    if (!subjectId) return;
    const blocks = textToBlocks(material.text);
    let target: TopicNode;
    if (nodeId) {
      const n = state.nodes[nodeId];
      target = upsert('nodes', { ...n, blocks: [...n.blocks, ...blocks] })[0];
    } else {
      const sib = childrenOf(subjectId, null);
      target = upsert('nodes', { id: uid(), subjectId, parentId: null, title: material.title, order: (sib[sib.length - 1]?.order ?? 0) + 1, blocks } as TopicNode)[0];
    }
    if (!material.nodeId) upsert('materials', { ...material, subjectId, nodeId: target.id });
    toast('Lektion erstellt – du kannst sie jetzt bearbeiten und formatieren.', 'success');
    onClose();
    navigate(`/edit/${target.id}`);
  };
  return (
    <Sheet open={open} onClose={onClose} title="Als Lektion übernehmen">
      <div className="stack">
        <p className="small muted">Der Text wird in Absätze und Überschriften gegliedert. Danach kannst du ihn im Editor mit Merksätzen, Beispielen und Grafiken anreichern.</p>
        <div className="field">
          <label>Fach</label>
          <select className="select" value={subjectId ?? ''} onChange={(e) => { setSubjectId(e.target.value || null); setNodeId(null); }}>
            <option value="">— bitte wählen —</option>
            {Object.values(app.subjects).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        {subjectId && (
          <div className="field">
            <label>An bestehendes Kapitel anhängen oder neues Kapitel erstellen</label>
            <NodePicker subjectId={subjectId} value={nodeId} onChange={setNodeId} />
            <span className="hint">Ohne Auswahl entsteht ein neues Klausurthema „{material.title}“</span>
          </div>
        )}
        <button className="btn primary" disabled={!subjectId} onClick={create}>Lektion erstellen</button>
      </div>
    </Sheet>
  );
}

