// Claude in der App: Chat mit Schnellaktionen, Kontext (Thema/Material), Quellenangaben
// und dem Speichern erzeugter Fragen und Karteikarten.
import { useEffect, useRef, useState } from 'react';
import { BookOpen, ExternalLink, FileText, Save, Send, Sparkles, Square, Trash2, Volume2, WifiOff } from 'lucide-react';
import { ACTIONS, AI_MODELS, aiAvailable, promptForClaudeApp, runAssistant, type AssistantAction } from '../lib/assistant';
import { archivedIds, state, toast, uid, updateProfile, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';

import { tts } from '../lib/tts';
import { toSpeech } from '../lib/text';
import type { ChatMessage } from '../lib/types';
import { Markdown, RichText } from '../components/RichText';
import { Sheet, TopBar, confirmDialog, useOnline } from '../components/ui';
import { Icon } from '../components/icons';
import { saveGenerated } from './Editors';

export function AssistantPage() {
  const app = useStore();
  const route = useRoute();
  const online = useOnline();
  const [nodeId, setNodeId] = useState<string | null>(route.query.get('node'));
  const [materialId, setMaterialId] = useState<string | null>(route.query.get('material'));
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState('');
  const [ctxSheet, setCtxSheet] = useState(false);
  const [saveFor, setSaveFor] = useState<ChatMessage | null>(null);
  const abort = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const chat = app.profile.chat;
  const ai = aiAvailable();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chat.length, streaming]);

  const ctxLabel = materialId ? app.materials[materialId]?.title : nodeId ? app.nodes[nodeId]?.title : null;

  const send = async (action: AssistantAction, text = input) => {
    if (busy) return;
    const label = ACTIONS.find((a) => a.id === action)?.label ?? '';
    const userText = action === 'ask' ? text.trim() : `${label}${ctxLabel ? ` – ${ctxLabel}` : ''}${text.trim() ? `: ${text.trim()}` : ''}`;
    if (action === 'ask' && !userText) return;
    const userMsg: ChatMessage = { id: uid(), role: 'user', text: userText, ts: Date.now() };
    const history = [...state.profile.chat, userMsg];
    updateProfile({ chat: history });
    setInput('');
    setBusy(true);
    setStreaming('');
    abort.current = new AbortController();
    let bisher = ''; // „streaming“ wäre hier noch der Stand vom Anfang
    const onDelta = (t: string) => {
      bisher = t;
      setStreaming(t);
    };
    try {
      const reply = await runAssistant(action, action === 'ask' ? userText : text.trim(), { nodeId, materialId }, history, onDelta, abort.current.signal);
      updateProfile({ chat: [...state.profile.chat, reply].slice(-60) });
    } catch (e: any) {
      if (!abort.current?.signal.aborted) updateProfile({ chat: [...state.profile.chat, { id: uid(), role: 'assistant', text: `Fehler: ${e?.message ?? e}`, ts: Date.now() }] });
      else if (bisher) updateProfile({ chat: [...state.profile.chat, { id: uid(), role: 'assistant', text: bisher + '\n\n_(abgebrochen)_', ts: Date.now() }] });
    } finally {
      setBusy(false);
      setStreaming('');
    }
  };

  /** Ohne Schlüssel: Frage samt Kapitel an die Claude-App weitergeben (Teilen-Menü oder Zwischenablage). */
  const inClaudeApp = async () => {
    const text = promptForClaudeApp(input, { nodeId, materialId });
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try {
        return await navigator.share({ text });
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('Frage und Kapitel sind kopiert. Füge sie in Claude ein.', 'success');
      window.open('https://claude.ai/new', '_blank', 'noopener');
    } catch {
      toast('Kopieren hat nicht geklappt.', 'error');
    }
  };

  return (
    <>
      <TopBar
        title="Claude"
        sub={ai ? AI_MODELS.find((m) => m.id === app.profile.settings.aiModel)?.label.replace(/ \(.*/, '') : online ? 'Noch nicht verbunden' : 'Offline'}
        right={chat.length > 0 && <button className="iconbtn" aria-label="Verlauf löschen" onClick={async () => { if (await confirmDialog('Gesprächsverlauf löschen?', { ok: 'Löschen' })) updateProfile({ chat: [] }); }}><Trash2 size={18} /></button>}
      />
      <div className="page narrow stack">
        {!ai && (
          online ? (
            <div className="card stack">
              <div>
                <div className="bold">Claude mit der App verbinden</div>
                <div className="small muted" style={{ marginTop: 4 }}>Dann kennt Claude dein Kapitel und antwortet direkt hier. Dafür brauchst du einen eigenen API-Schlüssel mit Guthaben.</div>
              </div>
              <div className="row wrap">
                <button className="btn primary sm" onClick={() => navigate('/settings?s=ai')}><Sparkles size={16} /> Einrichten</button>
                <button className="btn sm" onClick={inClaudeApp}><ExternalLink size={16} /> In der Claude-App fragen</button>
              </div>
            </div>
          ) : (
            <div className="callout info small"><WifiOff className="callout-icon" size={18} /><div>Du bist offline. Bis du wieder Internet hast, suche ich nur in deinen gespeicherten Inhalten.</div></div>
          )
        )}
        <button className="card click flat" style={{ padding: 12, textAlign: 'left', width: '100%' }} onClick={() => setCtxSheet(true)}>
          <div className="row">
            {materialId ? <FileText size={18} color="var(--accent-2)" /> : <BookOpen size={18} color="var(--accent)" />}
            <div className="grow">
              <div className="tiny muted">Claude bezieht sich auf</div>
              <div className="small bold ellipsis">{ctxLabel ?? 'Alle Unterlagen'}</div>
            </div>
            <span className="chip tiny">ändern</span>
          </div>
        </button>
        <div className="hscroll">
          {ACTIONS.filter((a) => a.id !== 'ask').map((a) => (
            <button key={a.id} className="chip" disabled={busy} onClick={() => send(a.id)} title={a.hint}>
              <Icon name={a.icon} size={14} /> {a.label}
            </button>
          ))}
        </div>

        <div className="chat" style={{ minHeight: '30vh', paddingBottom: 10 }}>
          {!chat.length && !busy && (
            <div className="empty">
              <div className="empty-icon"><Sparkles size={28} /></div>
              <h3>{ai ? 'Was soll ich dir erklären?' : 'Ohne Verbindung suche ich in deinen Unterlagen'}</h3>
              <p className="small">Schreib eine Frage oder tippe oben auf eine Aktion.</p>
            </div>
          )}
          {chat.map((m) => (
            <div key={m.id} className={`msg ${m.role}`}>
              {m.role === 'assistant' ? <Markdown text={m.text} /> : <RichText text={m.text} />}
              {m.role === 'assistant' && (
                <>
                  {m.sources && m.sources.length > 0 && (
                    <div className="sources">
                      <span className="tiny muted">Quellen:</span>
                      {m.sources.map((s, k) => (
                        <button key={k} className="chip tiny" onClick={() => navigate(s.kind === 'material' ? `/material/${s.id}` : `/learn/${s.id}`)} title={s.snippet}>
                          {s.kind === 'material' ? <FileText size={12} /> : <BookOpen size={12} />} {s.title}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="row wrap" style={{ marginTop: 8, gap: 4 }}>
                    <button className="iconbtn sm" aria-label="Vorlesen" onClick={() => tts.speakOnce(toSpeech(m.text.replace(/[#>*_]/g, '')))}><Volume2 size={15} /></button>
                    {m.offline && <span className="chip tiny">ohne Claude</span>}
                    {m.generated && ((m.generated.questions?.length ?? 0) + (m.generated.cards?.length ?? 0) > 0) && (
                      <button className="btn sm primary" onClick={() => setSaveFor(m)}><Save size={14} /> Prüfen & speichern</button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
          {busy && (
            <div className="msg assistant">
              {streaming ? <Markdown text={streaming} /> : <span className="typing"><i /><i /><i /></span>}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send('ask'); }}>
          <textarea
            rows={1}
            value={input}
            placeholder={ctxLabel ? `Frage zu „${ctxLabel}“ …` : 'Frag etwas zu deinen Unterlagen …'}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send('ask');
              }
            }}
          />
          {busy ? (
            <button type="button" className="iconbtn primary" aria-label="Stoppen" onClick={() => abort.current?.abort()}><Square size={16} fill="#fff" /></button>
          ) : (
            <button type="submit" className="iconbtn primary" aria-label="Senden" disabled={!input.trim()}><Send size={18} /></button>
          )}
        </form>
      </div>

      <Sheet open={ctxSheet} onClose={() => setCtxSheet(false)} title="Worauf soll ich mich beziehen?">
        <div className="list">
          <div className="list-item" onClick={() => { setNodeId(null); setMaterialId(null); setCtxSheet(false); }}><Sparkles size={16} /> Alle Unterlagen</div>
          {Object.values(app.subjects).map((s) => (
            <div key={s.id}>
              <div className="label" style={{ margin: '12px 6px 4px' }}>{s.name}</div>
              {Object.values(app.nodes).filter((n) => n.subjectId === s.id && !archivedIds().has(n.id)).sort((a, b) => (a.parentId ? 1 : 0) - (b.parentId ? 1 : 0) || a.order - b.order).map((n) => (
                <div key={n.id} className="list-item" style={{ paddingLeft: n.parentId ? 26 : 6 }} onClick={() => { setNodeId(n.id); setMaterialId(null); setCtxSheet(false); }}>
                  <BookOpen size={15} className="muted" /> <span className="small">{n.title}</span>
                </div>
              ))}
            </div>
          ))}
          {Object.values(app.materials).some((m) => !m.remote) && <div className="label" style={{ margin: '12px 6px 4px' }}>Materialien</div>}
          {Object.values(app.materials).filter((m) => !m.remote).map((m) => (
            <div key={m.id} className="list-item" onClick={() => { setMaterialId(m.id); setNodeId(m.nodeId); setCtxSheet(false); }}>
              <FileText size={15} className="muted" /> <span className="small">{m.title}</span>
            </div>
          ))}
        </div>
      </Sheet>
      {saveFor && <SaveGenerated msg={saveFor} defaultNode={nodeId ?? (materialId ? app.materials[materialId]?.nodeId : null)} onClose={() => setSaveFor(null)} />}
    </>
  );
}

function SaveGenerated({ msg, defaultNode, onClose }: { msg: ChatMessage; defaultNode: string | null | undefined; onClose: () => void }) {
  const app = useStore();
  const [target, setTarget] = useState<string>(defaultNode ?? '');
  const [qSel, setQSel] = useState<Set<number>>(() => new Set((msg.generated?.questions ?? []).map((_, i) => i)));
  const [cSel, setCSel] = useState<Set<number>>(() => new Set((msg.generated?.cards ?? []).map((_, i) => i)));
  const toggle = (set: Set<number>, i: number, fn: (s: Set<number>) => void) => {
    const n = new Set(set);
    n.has(i) ? n.delete(i) : n.add(i);
    fn(n);
  };
  return (
    <Sheet open onClose={onClose} title="Erzeugte Inhalte prüfen" wide>
      <div className="stack">
        <p className="small muted">Wähle aus, was du übernehmen willst. Prüfe erzeugte Inhalte kurz auf Richtigkeit.</p>
        <div className="field">
          <label>Speichern in Kapitel</label>
          <select className="select" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">— bitte wählen —</option>
            {Object.values(app.subjects).map((s) => (
              <optgroup key={s.id} label={s.name}>
                {Object.values(app.nodes).filter((n) => n.subjectId === s.id).map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        {(msg.generated?.questions ?? []).map((q, i) => (
          <label key={'q' + i} className="card flat checkbox" style={{ padding: 12, alignItems: 'flex-start' }}>
            <input type="checkbox" checked={qSel.has(i)} onChange={() => toggle(qSel, i, setQSel)} style={{ marginTop: 4 }} />
            <div className="small">
              <div className="bold"><RichText text={q.prompt ?? ''} /></div>
              {q.options && <div className="muted">{q.options.map((o, k) => `${(q.correct ?? []).includes(k) ? '✓' : '·'} ${o}`).join('   ')}</div>}
              {q.answers && <div style={{ color: 'var(--success)' }}>Antwort: {q.answers.join(' / ')}</div>}
              {q.type === 'truefalse' && <div style={{ color: 'var(--success)' }}>{q.correct?.[0] === 1 ? 'richtig' : 'falsch'}</div>}
            </div>
          </label>
        ))}
        {(msg.generated?.cards ?? []).map((c, i) => (
          <label key={'c' + i} className="card flat checkbox" style={{ padding: 12, alignItems: 'flex-start' }}>
            <input type="checkbox" checked={cSel.has(i)} onChange={() => toggle(cSel, i, setCSel)} style={{ marginTop: 4 }} />
            <div className="small"><b>Karte:</b> <RichText text={c.front} /> → <RichText text={c.back} /></div>
          </label>
        ))}
        <button
          className="btn primary"
          disabled={!target || qSel.size + cSel.size === 0}
          onClick={() => {
            saveGenerated(target, { questions: (msg.generated?.questions ?? []).filter((_, i) => qSel.has(i)), cards: (msg.generated?.cards ?? []).filter((_, i) => cSel.has(i)) });
            onClose();
          }}
        >
          <Save size={16} /> {qSel.size} Fragen & {cSel.size} Karten speichern
        </button>
      </div>
    </Sheet>
  );
}
