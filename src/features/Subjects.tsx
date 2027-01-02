// Fächer mit ihren Klausurthemen, Archiv und die Aktionen für Themen und Kapitel.
import { useEffect, useState } from 'react';
import { AlertTriangle, Archive, ArchiveRestore, ArrowDown, ArrowUp, BookOpen, ChevronRight, FilePlus2, FolderOpen, Heart, ListChecks, MoreHorizontal, Pencil, Plus, Trash2, Zap } from 'lucide-react';
import { archivedIds, childrenOf, deleteNodeCascade, deleteSubjectCascade, state, toast, uid, upsert, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { nodeStats } from '../lib/progress';
import { Suche } from '../components/Suche';
import { Empty, IconTile, ProgressBar, Segmented, Sheet, TopBar, confirmDialog, promptDialog } from '../components/ui';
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
    <Sheet open={open} onClose={onClose} title={subject ? 'Fach bearbeiten' : 'Neues Fach'}>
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

// ---------- Fächer → Klausurthemen ----------

/** Klausurthemen eines Fachs (oberste Ebene), wahlweise die aktuellen oder die archivierten. */
const themenVon = (subjectId: string, archiv: boolean) => childrenOf(subjectId, null).filter((n) => !!n.archived === archiv);

function ThemaRow({ node, archiv }: { node: TopicNode; archiv: boolean }) {
  const st = nodeStats(node.id);
  const kapitel = childrenOf(node.subjectId, node.id).length;
  const pct = st.questions ? Math.round((st.mastered / st.questions) * 100) : Math.round(st.progress * 100);
  return (
    <div className="rowitem" role="link" tabIndex={0} onClick={() => navigate(`/topic/${node.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/topic/${node.id}`)}>
      <div className="grow">
        <div className="t">{node.title}</div>
        <div className="d">{kapitel ? `${kapitel} Kapitel` : 'Einzelnes Kapitel'}{st.questions ? ` · ${pct} % sicher` : ''}</div>
        {!archiv && st.questions > 0 && <ProgressBar value={st.mastered / st.questions} className="duenn" />}
      </div>
      {archiv ? (
        <button className="btn sm" onClick={(e) => { e.stopPropagation(); setArchived(node, false); }}><ArchiveRestore size={16} /> Zurückholen</button>
      ) : <ChevronRight size={18} />}
    </div>
  );
}

export function setArchived(node: TopicNode, archived: boolean) {
  upsert('nodes', { ...state.nodes[node.id], archived });
  toast(archived ? `„${node.title}“ ist jetzt im Archiv` : `„${node.title}“ ist wieder da`, 'success');
}

function SubjectMenu({ subject, open, onClose, onEdit }: { subject: Subject; open: boolean; onClose: () => void; onEdit: () => void }) {
  const list = Object.values(state.subjects).sort((a, b) => a.order - b.order);
  const i = list.findIndex((s) => s.id === subject.id);
  const act = async (fn: () => any) => {
    onClose();
    await fn();
  };
  const move = (dir: -1 | 1) => upsert('subjects', list.map((s) => ({ ...s, order: s.id === subject.id ? i + dir : s.id === list[i + dir].id ? i : list.indexOf(s) })));
  return (
    <Sheet open={open} onClose={onClose} title={subject.name}>
      <div className="list">
        <div className="list-item" onClick={() => act(() => addChildNode(subject.id, null))}><Plus size={18} /> Klausurthema hinzufügen</div>
        <div className="list-item" onClick={() => act(() => navigate(`/review?scope=${subject.id}`))}><Zap size={18} /> Ganzes Fach üben</div>
        <div className="list-item" onClick={() => act(() => navigate(`/materials?subject=${subject.id}`))}><FolderOpen size={18} /> Eigenes Material</div>
        <div className="list-item" onClick={() => act(onEdit)}><Pencil size={18} /> Name, Symbol und Farbe</div>
        {i > 0 && <div className="list-item" onClick={() => act(() => move(-1))}><ArrowUp size={18} /> Nach oben</div>}
        {i < list.length - 1 && <div className="list-item" onClick={() => act(() => move(1))}><ArrowDown size={18} /> Nach unten</div>}
        <div className="list-item" style={{ color: 'var(--error)' }} onClick={() => act(async () => {
          if (await confirmDialog(`Fach „${subject.name}“ mit allen Inhalten und Lernständen löschen? Eigenes Material bleibt erhalten.`, { danger: true, ok: 'Fach löschen' })) {
            deleteSubjectCascade(subject.id);
            navigate('/subjects');
          }
        })}><Trash2 size={18} /> Fach löschen</div>
      </div>
    </Sheet>
  );
}

function FachBlock({ subject, archiv, immerOffen }: { subject: Subject; archiv: boolean; immerOffen?: boolean }) {
  const [open, setOpen] = useState(true);
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const themen = themenVon(subject.id, archiv);
  const offen = open || !!immerOffen;
  return (
    <section>
      <div className="fach-kopf" style={{ marginBottom: 8 }}>
        <button aria-expanded={offen} onClick={() => setOpen(!open)}>
          <IconTile icon={subject.icon} color={subject.color} size="sm" />
          <h2 className="grow ellipsis">{subject.name}</h2>
          {!immerOffen && <ChevronRight size={18} className={`twisty ${offen ? 'open' : ''}`} />}
        </button>
        <button className="iconbtn" aria-label={`${subject.name}: Aktionen`} onClick={() => setMenu(true)}><MoreHorizontal size={20} /></button>
      </div>
      {offen && (
        <div className="rows">
          {themen.map((n) => <ThemaRow key={n.id} node={n} archiv={archiv} />)}
          {!themen.length && <button className="rowitem" onClick={() => addChildNode(subject.id, null)}><Plus size={18} /><div className="grow"><div className="t">Klausurthema hinzufügen</div></div></button>}
        </div>
      )}
      <SubjectMenu subject={subject} open={menu} onClose={() => setMenu(false)} onEdit={() => setEdit(true)} />
      <SubjectEditor open={edit} subject={subject} onClose={() => setEdit(false)} />
    </section>
  );
}

export function SubjectsPage() {
  const app = useStore();
  const route = useRoute();
  const archiv = route.query.get('archiv') === '1';
  const [neu, setNeu] = useState(route.query.get('new') === '1');
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const imArchiv = Object.values(app.nodes).filter((n) => !n.parentId && n.archived).length;
  const sichtbar = archiv ? subjects.filter((s) => themenVon(s.id, true).length) : subjects;
  const favoriten = Object.values(app.nodes).filter((n) => n.favorite && !archivedIds().has(n.id));
  // Der Suchtext steht in der Adresse, damit „Zurück“ aus einem Kapitel wieder zu den Treffern führt
  const sucheNach = (text: string) => {
    const q = new URLSearchParams(route.query);
    text ? q.set('suche', text) : q.delete('suche');
    navigate(`/subjects?${q}`, { replace: true });
  };
  return (
    <>
      <TopBar title="Fächer" right={<button className="iconbtn" aria-label="Neues Fach" onClick={() => setNeu(true)}><Plus size={22} /></button>} />
      <div className="page narrow stack-lg">
        <Suche text={route.query.get('suche') ?? ''} onText={sucheNach} link={(to) => ({ href: `#${to}` })}>
          <Segmented full value={archiv ? 1 : 0} onChange={(v) => navigate(v ? '/subjects?archiv=1' : '/subjects', { replace: true })} options={[{ value: 0, label: 'Aktuell' }, { value: 1, label: `Archiv${imArchiv ? ` (${imArchiv})` : ''}` }]} />
          {!sichtbar.length && (archiv
            ? <Empty icon="layers" title="Das Archiv ist leer" text="Nach der Klausur kannst du ein Thema hierher legen: Thema öffnen, oben rechts auf die drei Punkte, „Ins Archiv“." />
            : <Empty icon="library" title="Noch keine Fächer" text="Schreib in Claude „/mindora“ und schick deinen Stoff. Oder leg selbst ein Fach an." action={<button className="btn primary" onClick={() => setNeu(true)}>Fach anlegen</button>} />)}
          {!archiv && favoriten.length > 0 && (
            <div className="hscroll" aria-label="Favoriten">
              {favoriten.map((n) => <button key={n.id} className="chip" onClick={() => navigate(`/topic/${n.id}`)}><Heart size={14} fill="currentColor" color="#ff5c8a" /> {n.title}</button>)}
            </div>
          )}
          {sichtbar.map((s) => <FachBlock key={s.id} subject={s} archiv={archiv} />)}
        </Suche>
      </div>
      <SubjectEditor open={neu} onClose={() => setNeu(false)} />
    </>
  );
}

export function SubjectPage({ id }: { id: string }) {
  const app = useStore();
  const s = app.subjects[id];
  if (!s) return <><TopBar title="Fach" /><div className="page"><Empty title="Fach nicht gefunden" action={<button className="btn" onClick={() => navigate('/subjects')}>Zur Übersicht</button>} /></div></>;
  return (
    <>
      <TopBar title={s.name} sub={s.description} backTo="/subjects" />
      <div className="page narrow stack-lg"><FachBlock subject={s} archiv={false} immerOffen /></div>
    </>
  );
}

// ---------- Aktionen für einen Knoten ----------

export async function addChildNode(subjectId: string, parentId: string | null) {
  const title = await promptDialog(parentId ? 'Neues Kapitel' : 'Neues Klausurthema', '', 'Titel');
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
        {!node.parentId && <div className="list-item" onClick={() => act(() => { setArchived(node, !node.archived); if (!node.archived) navigate('/subjects'); })}>{node.archived ? <ArchiveRestore size={18} /> : <Archive size={18} />} {node.archived ? 'Aus dem Archiv zurückholen' : 'Ins Archiv (Klausur geschrieben)'}</div>}
        <div className="list-item" onClick={() => act(() => navigate(`/topic/${node.id}?tab=questions`))}><ListChecks size={18} /> Fragen, Karten und Material verwalten</div>
        <div className="list-item" onClick={() => act(() => addChildNode(node.subjectId, node.id))}><FilePlus2 size={18} /> Kapitel hinzufügen</div>
        <div className="list-item" onClick={() => act(async () => { const t = await promptDialog('Umbenennen', node.title); if (t) upsert('nodes', { ...node, title: t }); })}><Pencil size={18} /> Umbenennen</div>
        <div className="list-item" onClick={() => act(() => navigate(`/edit/${node.id}`))}><BookOpen size={18} /> Lerninhalt bearbeiten</div>
        <div className="list-item" onClick={() => act(() => upsert('nodes', { ...node, favorite: !node.favorite }))}><Heart size={18} /> {node.favorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren'}</div>
        <div className="list-item" onClick={() => act(() => upsert('nodes', { ...node, difficult: !node.difficult }))}><AlertTriangle size={18} /> {node.difficult ? 'Nicht mehr als schwierig markieren' : 'Als schwierig markieren'}</div>
        {i > 0 && <div className="list-item" onClick={() => act(() => swap(-1))}><ArrowUp size={18} /> Nach oben</div>}
        {i < siblings.length - 1 && <div className="list-item" onClick={() => act(() => swap(1))}><ArrowDown size={18} /> Nach unten</div>}
        <div className="list-item" style={{ color: 'var(--error)' }} onClick={() => act(async () => {
          if (await confirmDialog(`„${node.title}“ mit allen Kapiteln, Fragen, Karten und Aufgaben löschen?`, { danger: true, ok: 'Löschen' })) {
            const parent = node.parentId;
            deleteNodeCascade(node.id);
            navigate(parent ? `/topic/${parent}` : `/subject/${node.subjectId}`);
          }
        })}><Trash2 size={18} /> Löschen</div>
      </div>
    </Sheet>
  );
}
