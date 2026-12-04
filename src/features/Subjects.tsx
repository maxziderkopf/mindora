// Fächerverwaltung und Themenbaum (beliebig tief verschachtelte Kapitel).
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Brain, ChevronRight, FilePlus2, GraduationCap, Heart, MoreHorizontal, Pencil, Plus, Trash2, AlertTriangle, Zap, FolderOpen, Library } from 'lucide-react';
import { childrenOf, deleteNodeCascade, deleteSubjectCascade, state, uid, upsert, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { nodeStats, subjectStats } from '../lib/progress';
import { Empty, IconTile, ProgressBar, Sheet, TopBar, confirmDialog, promptDialog, MasteryBar } from '../components/ui';
import { SUBJECT_COLORS, SUBJECT_ICONS } from '../components/icons';
import type { Subject, TopicNode } from '../lib/types';

export function SubjectEditor({ subject, open, onClose }: { subject?: Subject; open: boolean; onClose: () => void }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('book');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [desc, setDesc] = useState('');
  const [lang, setLang] = useState('de-DE');
  useEffect(() => {
    if (!open) return;
    setName(subject?.name ?? '');
    setIcon(subject?.icon ?? 'book');
    setColor(subject?.color ?? SUBJECT_COLORS[Object.keys(state.subjects).length % SUBJECT_COLORS.length]);
    setDesc(subject?.description ?? '');
    setLang(subject?.lang ?? 'de-DE');
  }, [open, subject]);
  const save = () => {
    const id = subject?.id ?? uid();
    upsert('subjects', { id, name: name.trim(), icon, color, description: desc.trim() || undefined, lang, order: subject?.order ?? Object.keys(state.subjects).length });
    onClose();
    if (!subject) navigate(`/subject/${id}`);
  };
  return (
    <Sheet open={open} onClose={onClose} title={subject ? 'Fach bearbeiten' : 'Neues Fach oder Thema'}>
      <div className="stack">
        <div className="field">
          <label>Name</label>
          <input className="input" autoFocus value={name} placeholder="z. B. Mathematik, Chemie, Gitarre, Steuern …" onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Beschreibung (optional)</label>
          <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>
        <div className="field">
          <label>Symbol</label>
          <div className="row wrap" style={{ gap: 6 }}>
            {Object.entries(SUBJECT_ICONS).map(([k, C]) => (
              <button key={k} className={`iconbtn filled ${icon === k ? 'on' : ''}`} style={icon === k ? { borderColor: color, color } : undefined} onClick={() => setIcon(k)} aria-label={k}>
                <C size={20} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Farbe</label>
          <div className="row wrap" style={{ gap: 8 }}>
            {SUBJECT_COLORS.map((c) => (
              <button key={c} onClick={() => setColor(c)} aria-label={c} style={{ width: 34, height: 34, borderRadius: 12, background: c, border: color === c ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer' }} />
            ))}
          </div>
        </div>
        <div className="field">
          <label>Sprache der Inhalte (für das Vorlesen)</label>
          <select className="select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="de-DE">Deutsch</option>
            <option value="en-GB">Englisch (britisch)</option>
            <option value="en-US">Englisch (amerikanisch)</option>
            <option value="es-ES">Spanisch</option>
            <option value="fr-FR">Französisch</option>
          </select>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={onClose}>Abbrechen</button>
          <button className="btn primary" disabled={!name.trim()} onClick={save}>Speichern</button>
        </div>
      </div>
    </Sheet>
  );
}

export function SubjectsPage() {
  const app = useStore();
  const route = useRoute();
  const [editor, setEditor] = useState<{ open: boolean; subject?: Subject }>({ open: route.query.get('new') === '1' });
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const move = (s: Subject, dir: -1 | 1) => {
    const i = subjects.indexOf(s);
    const other = subjects[i + dir];
    if (!other) return;
    upsert('subjects', [{ ...s, order: other.order }, { ...other, order: s.order }]);
  };
  return (
    <>
      <TopBar title="Fächer & Themen" right={<button className="btn sm primary" onClick={() => setEditor({ open: true })}><Plus size={16} /> Neu</button>} />
      <div className="page stack">
        {!subjects.length && <Empty icon="library" title="Noch keine Fächer" text="Lege dein erstes Fach an oder lade fertige Inhalte aus der Bibliothek." action={<div className="row" style={{ justifyContent: 'center' }}><button className="btn primary" onClick={() => setEditor({ open: true })}>Fach anlegen</button><button className="btn" onClick={() => navigate('/library')}>Bibliothek</button></div>} />}
        {subjects.map((s, i) => {
          const ss = subjectStats(s.id);
          return (
            <div key={s.id} className="card click" onClick={() => navigate(`/subject/${s.id}`)}>
              <div className="row">
                <IconTile icon={s.icon} color={s.color} size="lg" />
                <div className="grow">
                  <h3>{s.name}</h3>
                  {s.description && <div className="small muted ellipsis">{s.description}</div>}
                  <div className="row" style={{ marginTop: 8 }}>
                    <ProgressBar value={ss.progress} className="grow" />
                    <span className="tiny bold">{Math.round(ss.progress * 100)} %</span>
                  </div>
                </div>
                <div className="col" style={{ gap: 2 }} onClick={(e) => e.stopPropagation()}>
                  <button className="iconbtn sm" aria-label="Nach oben" disabled={i === 0} onClick={() => move(s, -1)}><ArrowUp size={16} /></button>
                  <button className="iconbtn sm" aria-label="Nach unten" disabled={i === subjects.length - 1} onClick={() => move(s, 1)}><ArrowDown size={16} /></button>
                </div>
              </div>
            </div>
          );
        })}
        <button className="card click" style={{ width: '100%', borderStyle: 'dashed' }} onClick={() => navigate('/library')}>
          <div className="row">
            <IconTile icon="library" color="#ffcc4d" />
            <div className="grow" style={{ textAlign: 'left' }}>
              <div className="bold">Bibliothek</div>
              <div className="small muted">Fertige Lernpakete herunterladen und offline nutzen</div>
            </div>
            <ChevronRight size={18} className="muted" />
          </div>
        </button>
      </div>
      <SubjectEditor open={editor.open} subject={editor.subject} onClose={() => setEditor({ open: false })} />
    </>
  );
}

// ---------- Aktionen für einen Knoten ----------

export async function addChildNode(subjectId: string, parentId: string | null) {
  const title = await promptDialog(parentId ? 'Neues Unterkapitel' : 'Neues Thema', '', 'Titel');
  if (!title) return null;
  const siblings = childrenOf(subjectId, parentId);
  const [n] = upsert('nodes', { id: uid(), subjectId, parentId, title, order: (siblings[siblings.length - 1]?.order ?? 0) + 1, blocks: [] } as Partial<TopicNode>);
  return n as TopicNode;
}

export function NodeMenu({ node, open, onClose }: { node: TopicNode; open: boolean; onClose: () => void }) {
  const siblings = childrenOf(node.subjectId, node.parentId);
  const i = siblings.findIndex((s) => s.id === node.id);
  const swap = (dir: -1 | 1) => {
    const o = siblings[i + dir];
    if (!o) return;
    upsert('nodes', [{ ...node, order: o.order }, { ...o, order: node.order === o.order ? o.order + dir : node.order }]);
  };
  const act = async (fn: () => any) => {
    onClose();
    await fn();
  };
  return (
    <Sheet open={open} onClose={onClose} title={node.title}>
      <div className="list">
        <div className="list-item" onClick={() => act(() => addChildNode(node.subjectId, node.id))}><FilePlus2 size={18} /> Unterkapitel hinzufügen</div>
        <div className="list-item" onClick={() => act(async () => { const t = await promptDialog('Umbenennen', node.title); if (t) upsert('nodes', { ...node, title: t }); })}><Pencil size={18} /> Umbenennen</div>
        <div className="list-item" onClick={() => act(() => navigate(`/edit/${node.id}`))}><BookOpen size={18} /> Lerninhalt bearbeiten</div>
        <div className="list-item" onClick={() => act(() => upsert('nodes', { ...node, favorite: !node.favorite }))}><Heart size={18} /> {node.favorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren'}</div>
        <div className="list-item" onClick={() => act(() => upsert('nodes', { ...node, difficult: !node.difficult }))}><AlertTriangle size={18} /> {node.difficult ? 'Nicht mehr als schwierig markieren' : 'Als schwierig markieren'}</div>
        {i > 0 && <div className="list-item" onClick={() => act(() => swap(-1))}><ArrowUp size={18} /> Nach oben</div>}
        {i < siblings.length - 1 && <div className="list-item" onClick={() => act(() => swap(1))}><ArrowDown size={18} /> Nach unten</div>}
        <div className="list-item" style={{ color: 'var(--error)' }} onClick={() => act(async () => {
          if (await confirmDialog(`„${node.title}“ mit allen Unterkapiteln, Fragen, Karten und Aufgaben löschen?`, { danger: true, ok: 'Löschen' })) {
            const parent = node.parentId;
            deleteNodeCascade(node.id);
            navigate(parent ? `/topic/${parent}` : `/subject/${node.subjectId}`);
          }
        })}><Trash2 size={18} /> Löschen</div>
      </div>
    </Sheet>
  );
}

function TreeNode({ node, depth }: { node: TopicNode; depth: number }) {
  const kids = childrenOf(node.subjectId, node.id);
  const [open, setOpen] = useState(depth < 1);
  const [menu, setMenu] = useState(false);
  const st = nodeStats(node.id);
  return (
    <div className="tree-node">
      <div className="tree-row" onClick={() => navigate(`/topic/${node.id}`)}>
        <button className="iconbtn sm" style={{ visibility: kids.length ? 'visible' : 'hidden' }} aria-label={open ? 'Zuklappen' : 'Aufklappen'} onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>
          <ChevronRight size={16} className={`twisty ${open ? 'open' : ''}`} />
        </button>
        <div className="grow">
          <div className="row" style={{ gap: 6 }}>
            <span className="bold ellipsis" style={{ fontSize: depth ? '0.95rem' : '1rem' }}>{node.title}</span>
            {node.favorite && <Heart size={13} color="#ff5c8a" fill="#ff5c8a" />}
            {node.difficult && <AlertTriangle size={13} color="#ffb547" />}
            {state.progress[node.id]?.completed && <span className="chip success tiny" style={{ padding: '1px 7px' }}>✓</span>}
          </div>
          <div className="row" style={{ gap: 8, marginTop: 4 }}>
            <ProgressBar value={st.progress} className="grow" />
            <span className="tiny muted" style={{ minWidth: 34, textAlign: 'right' }}>{Math.round(st.progress * 100)} %</span>
          </div>
        </div>
        <button className="iconbtn sm" aria-label="Aktionen" onClick={(e) => { e.stopPropagation(); setMenu(true); }}>
          <MoreHorizontal size={18} />
        </button>
      </div>
      {open && kids.length > 0 && (
        <div className="tree-children">
          {kids.map((k) => <TreeNode key={k.id} node={k} depth={depth + 1} />)}
        </div>
      )}
      <NodeMenu node={node} open={menu} onClose={() => setMenu(false)} />
    </div>
  );
}

export function SubjectPage({ id }: { id: string }) {
  const app = useStore();
  const s = app.subjects[id];
  const [edit, setEdit] = useState(false);
  if (!s) return <div className="page"><Empty title="Fach nicht gefunden" action={<button className="btn" onClick={() => navigate('/subjects')}>Zur Übersicht</button>} /></div>;
  const roots = childrenOf(id, null);
  const ss = subjectStats(id);
  const materials = Object.values(app.materials).filter((m) => m.subjectId === id).length;
  return (
    <>
      <TopBar title={s.name} sub={s.description} backTo="/subjects" right={<button className="iconbtn" aria-label="Fach bearbeiten" onClick={() => setEdit(true)}><Pencil size={18} /></button>} />
      <div className="page stack-lg">
        <div className="card glow" style={{ ['--glow' as any]: s.color + '44' }}>
          <div className="row">
            <IconTile icon={s.icon} color={s.color} size="lg" />
            <div className="grow">
              <div className="row between"><h2>{ss.questions ? Math.round((ss.mastered / ss.questions) * 100) : 0} % sicher</h2></div>
              <MasteryBar mastered={ss.mastered} once={ss.once} wrong={ss.wrong} total={ss.questions} legend thick />
              <div className="row wrap tiny muted" style={{ marginTop: 8, gap: 12 }}>
                <span>{ss.learnedCards}/{ss.cards} Karten gelernt</span>
                <span>{ss.readBlocks}/{ss.blocks} Abschnitte gelesen</span>
              </div>
            </div>
          </div>
        </div>
        <div className="grid four">
          <button className="mode-tile" style={{ ['--c' as any]: '#2fd38c' }} disabled={!ss.questions} onClick={() => navigate(`/quiz/${id}`)}><Zap size={22} color="#2fd38c" /><div className="t">Quiz</div><div className="d">{ss.questions} Fragen</div></button>
          <button className="mode-tile" style={{ ['--c' as any]: '#8b6cff' }} disabled={!ss.cards} onClick={() => navigate(`/cards/${id}`)}><Brain size={22} color="#8b6cff" /><div className="t">Karteikarten</div><div className="d">{ss.dueCards} fällig · {ss.newCards} neu</div></button>
          <button className="mode-tile" style={{ ['--c' as any]: '#ffb547' }} disabled={!ss.questions} onClick={() => navigate(`/exam?scope=${id}`)}><GraduationCap size={22} color="#ffb547" /><div className="t">Prüfung</div><div className="d">Simulation mit Zeitlimit</div></button>
          <button className="mode-tile" style={{ ['--c' as any]: '#4f8cff' }} onClick={() => navigate(`/materials?subject=${id}`)}><FolderOpen size={22} color="#4f8cff" /><div className="t">Material</div><div className="d">{materials} Dokumente</div></button>
        </div>
        <div>
          <div className="section-head">
            <h2>Themen & Kapitel</h2>
            <button className="btn sm" onClick={() => addChildNode(id, null)}><Plus size={16} /> Thema</button>
          </div>
          <div className="card flat" style={{ padding: 6 }}>
            {roots.length ? roots.map((n) => <TreeNode key={n.id} node={n} depth={0} />) : (
              <Empty icon="book" title="Noch keine Themen" text="Lege Themen an und unterteile sie in Kapitel und Unterkapitel." action={<button className="btn primary" onClick={() => addChildNode(id, null)}><Plus size={16} /> Erstes Thema</button>} />
            )}
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn ghost sm" style={{ color: 'var(--error)' }} onClick={async () => {
            if (await confirmDialog(`Fach „${s.name}“ mit allen Inhalten und Lernständen löschen? Materialien bleiben erhalten.`, { danger: true, ok: 'Fach löschen' })) {
              deleteSubjectCascade(id);
              navigate('/subjects');
            }
          }}><Trash2 size={15} /> Fach löschen</button>
          <button className="btn ghost sm" onClick={() => navigate('/library')}><Library size={15} /> Bibliothek</button>
        </div>
      </div>
      <SubjectEditor open={edit} subject={s} onClose={() => setEdit(false)} />
    </>
  );
}
