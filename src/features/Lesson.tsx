// Lernmodus: Lektion lesen oder anhören. Lesefortschritt wird pro Abschnitt gespeichert,
// der vorgelesene Satz (und wenn möglich das Wort) wird hervorgehoben.
// Aus dem Quiz oder einer Prüfungsauswertung geöffnet (?frage=…) zeigt sie die Stelle zur Frage und führt danach dorthin zurück.
// Aus der Suche geöffnet (?suche=…) zeigt sie die Zeile, in der das Wort steht. Der Lesestand bleibt in beiden Fällen, wie er war.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Headphones, Pause, Pencil, Zap, Brain, List, ScanText, Sparkles } from 'lucide-react';
import { nextLesson, nodePath, state, useStore, updateProfile } from '../lib/store';
import { back, navigate, useRoute } from '../lib/router';
import { record, startStudyTimer } from '../lib/activity';
import { startsatz } from '../lib/hoeren';
import { rundenAdresse } from '../lib/offen';
import { saveProgress } from '../lib/progress';
import { findeStelle } from '../lib/stelle';
import { fundstelle } from '../lib/suchfeld';
import { buildLessonTrack, tts, useTts } from '../lib/tts';
import { plain } from '../lib/text';
import { pagesFor } from '../lib/pages';
import { sound } from '../lib/sound';
import { BlockView } from '../components/BlockView';
import { Empty, ProgressBar, Sheet, TopBar } from '../components/ui';
import type { NodeProgress } from '../lib/types';

/** Gesuchte Wörter an der Stelle farbig unterlegen, ohne den Text anzufassen. Ältere Browser zeigen nur die Stelle. */
function markiere(stelle: Element, woerter: RegExp) {
  if (!CSS.highlights) return;
  const bereiche: Range[] = [];
  const texte = document.createTreeWalker(stelle, NodeFilter.SHOW_TEXT);
  while (texte.nextNode()) {
    const text = texte.currentNode as Text;
    for (const m of text.data.matchAll(woerter)) {
      const r = document.createRange();
      r.setStart(text, m.index);
      r.setEnd(text, m.index + m[0].length);
      bereiche.push(r);
    }
  }
  CSS.highlights.set('suche', new Highlight(...bereiche));
}

export function LessonPage({ id }: { id: string }) {
  const app = useStore();
  const node = app.nodes[id];
  const t = useTts();
  const containerRef = useRef<HTMLDivElement>(null);
  const query = useRoute().query;
  const frage = query.get('frage');
  const gesucht = query.get('suche');
  const fund = useMemo(() => (gesucht && node ? fundstelle(id, gesucht) : undefined), [id, gesucht]);
  const stelle = useMemo(() => {
    const q = frage ? state.questions[frage] : undefined;
    return q && q.nodeId === id && node ? findeStelle(node.blocks, q) : fund?.stelle;
  }, [id, frage]);
  /** Nur nachgeschlagen, nicht gelesen */
  const nachgelesen = !!frage || !!fund;
  const [expanded, setExpanded] = useState<Set<string>>(new Set(stelle ? [stelle.block] : []));
  const [toc, setToc] = useState(false);
  const [abschnitt, setAbschnitt] = useState<string | null>(null);
  const trackIsMine = t.track?.nodeId === id;
  const prevTrackNode = useRef<string | undefined>(t.track?.nodeId);
  const satzElement = (satz?: string) => (satz ? containerRef.current?.querySelector<HTMLElement>(`[data-seg="${CSS.escape(satz)}"]`) : null);

  // Position merken & Lernzeit messen
  useEffect(() => {
    if (!node) return;
    if (!nachgelesen) updateProfile({ lastPosition: { route: `/learn/${id}`, label: node.title, sub: `Lernen · ${state.subjects[node.subjectId]?.name ?? ''}`, nodeId: id, ts: Date.now() } });
    const stop = startStudyTimer(id);
    const p = state.progress[id];
    if (stelle) {
      const block = document.getElementById(`blk-${stelle.block}`);
      const ziel = (stelle.zeile !== undefined && block?.querySelectorAll('li')[stelle.zeile]) || block;
      ziel?.classList.add('fundstelle');
      if (ziel && fund) markiere(ziel, fund.marke);
      setTimeout(() => ziel?.scrollIntoView({ block: ziel.offsetHeight > innerHeight * 0.6 ? 'start' : 'center' }), 200);
    } else {
      window.scrollTo(0, 0);
      // Zum Satz, der gerade vorgelesen wird oder bei dem das Vorlesen aufgehört hat, sonst zum zuletzt gelesenen Abschnitt
      const stimme = tts.getState();
      const spricht = stimme.playing && stimme.track?.nodeId === id;
      const satz = satzElement(spricht ? stimme.track!.segments[stimme.index].id : p?.satz);
      const abschnitt = p?.completed ? null : document.getElementById(`blk-${p?.lastBlock}`);
      const ziel = spricht || (satz && abschnitt?.contains(satz)) ? satz : abschnitt;
      if (!frage && ziel) setTimeout(() => ziel.scrollIntoView({ block: 'center' }), 200);
    }
    return () => {
      stop();
      CSS.highlights?.delete('suche');
      // Zurück bei der Frage soll das Vorlesen nicht weiterlaufen
      if (frage && tts.getState().track?.nodeId === id) tts.pause();
    };
  }, [id]);

  // Aktuellen Abschnitt fürs Inhaltsverzeichnis bestimmen
  useEffect(() => {
    if (!node) return;
    const ids = node.blocks.filter((b) => b.type === 'heading').map((b) => b.id);
    let frame = 0;
    const messen = () => {
      frame = 0;
      let jetzt: string | null = null;
      for (const h of ids) {
        const el = document.getElementById(`blk-${h}`);
        if (el && el.getBoundingClientRect().top < 150) jetzt = h;
      }
      setAbschnitt(jetzt);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(messen));
    window.addEventListener('scroll', onScroll, { passive: true });
    messen();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [id, node?.blocks]);

  // Gelesene Abschnitte erfassen
  useEffect(() => {
    if (!node || !containerRef.current || nachgelesen) return;
    const timers = new Map<string, number>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const bid = (e.target as HTMLElement).dataset.block!;
          if (e.isIntersecting) {
            timers.set(
              bid,
              window.setTimeout(() => {
                const p = state.progress[id];
                const block = node.blocks.find((b) => b.id === bid);
                // Solange der zuletzt gehörte Satz noch zu sehen ist, bleibt er die Stelle zum Weitermachen
                const satz = satzElement(p?.satz)?.getBoundingClientRect();
                const patch: Partial<NodeProgress> = satz && satz.bottom > 0 && satz.top < innerHeight ? {} : { lastBlock: bid };
                const neu = !!block && block.type !== 'heading' && !p?.readBlocks.includes(bid);
                if (neu) patch.readBlocks = [...(p?.readBlocks ?? []), bid];
                saveProgress(id, patch);
                if (neu && !p?.completed) record('section', { nodeId: id });
              }, 1600),
            );
          } else {
            clearTimeout(timers.get(bid));
          }
        }
      },
      { threshold: 0.6 },
    );
    containerRef.current.querySelectorAll('[data-block]').forEach((el) => obs.observe(el));
    return () => {
      obs.disconnect();
      timers.forEach((x) => clearTimeout(x));
    };
  }, [id, node?.blocks]);

  // Aktiven Satz hervorheben + mitscrollen + Wort-Hervorhebung
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    root.querySelectorAll('.tts-active').forEach((el) => el.classList.remove('tts-active'));
    root.querySelectorAll('.tts-block').forEach((el) => el.classList.remove('tts-block'));
    const hl = (CSS as any).highlights as Map<string, any> | undefined;
    hl?.delete('tts-word');
    if (!trackIsMine) return;
    const seg = t.track!.segments[t.index];
    if (!seg) return;
    const el = root.querySelector(`[data-seg="${CSS.escape(seg.id)}"]`) as HTMLElement | null;
    if (!el) return;
    el.classList.add('tts-active');
    el.closest('[data-block]')?.classList.add('tts-block');
    if (state.profile.settings.ttsFollow && t.playing) {
      const r = el.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 200) el.scrollIntoView({ block: 'center', behavior: state.profile.settings.reduceMotion ? 'auto' : 'smooth' });
    }
    // Wort-Hervorhebung (CSS Custom Highlight API), nur wenn Anzeige- und Sprechtext übereinstimmen
    if (hl && t.word && t.word.segId === seg.id && typeof (window as any).Highlight === 'function') {
      const shown = el.textContent ?? '';
      const offset = seg.speak.indexOf(plain(seg.display ?? '').trim().slice(0, 12));
      if (offset >= 0 && !/\$/.test(seg.display ?? '')) {
        const start = t.word.start - offset;
        const end = start + t.word.len;
        if (start >= 0 && end <= shown.length) {
          const range = document.createRange();
          let pos = 0;
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          let n: Node | null;
          let started = false;
          while ((n = walker.nextNode())) {
            const len = n.textContent?.length ?? 0;
            if (!started && start < pos + len) {
              range.setStart(n, start - pos);
              started = true;
            }
            if (started && end <= pos + len) {
              range.setEnd(n, end - pos);
              hl.set('tts-word', new (window as any).Highlight(range));
              break;
            }
            pos += len;
          }
        }
      }
    }
  }, [t.index, t.track, t.word, t.playing, trackIsMine]);

  // Wenn die Vorlesefunktion automatisch zum nächsten Kapitel springt, mitnavigieren
  useEffect(() => {
    const prev = prevTrackNode.current;
    prevTrackNode.current = t.track?.nodeId;
    if (prev === id && t.track?.nodeId && t.track.nodeId !== id) {
      navigate(`/learn/${t.track.nodeId}${frage ? `?${query}` : ''}`, { replace: true });
    }
  }, [t.track?.nodeId]);

  if (!node) return <><TopBar title="Lektion" /><div className="page"><Empty title="Lektion nicht gefunden" /></div></>;
  const subject = app.subjects[node.subjectId];
  const p = app.progress[id];
  const readable = node.blocks.filter((b) => b.type !== 'heading').length;
  const read = p?.completed ? readable : Math.min(readable, p?.readBlocks.length ?? 0);
  const next = nextLesson(id);
  const path = nodePath(id);
  const questions = Object.values(app.questions).filter((q) => q.nodeId === id).length;
  const cards = Object.values(app.cards).filter((c) => c.nodeId === id).length;

  const headings = node.blocks.filter((b) => b.type === 'heading');
  const jetzt = headings.find((h) => h.id === abschnitt);
  const pages = pagesFor(id).pages;
  const springe = (blockId: string) => {
    setToc(false);
    setTimeout(() => document.getElementById(`blk-${blockId}`)?.scrollIntoView({ block: 'start', behavior: state.profile.settings.reduceMotion ? 'auto' : 'smooth' }), 30);
  };
  const verzeichnis = (
    <div className="toc-list">
      {headings.map((h, i) => (
        <button key={h.id} className={h.id === abschnitt ? 'jetzt' : ''} onClick={() => springe(h.id)}><span>{i + 1}</span><span className="grow">{plain(h.text)}</span></button>
      ))}
    </div>
  );

  // Nur nachgelesen zählt nicht als Lesen, die gemerkte Stelle bleibt dann stehen
  const baueTrack = (auf = expanded, ohneStelle = !!frage) => ({ ...buildLessonTrack(node, auf), ohneStelle });
  const ensureTrack = () => {
    if (!trackIsMine) tts.load(baueTrack(), 0, false);
  };
  const listen = () => {
    if (trackIsMine && !!t.track!.ohneStelle === !!frage) return tts.toggle();
    // ab der markierten Stelle oder dort, wo es zuletzt aufgehört hat
    const track = baueTrack();
    const marke = containerRef.current?.querySelector<HTMLElement>('.fundstelle [data-seg]')?.dataset.seg;
    tts.load(track, nachgelesen ? track.segments.findIndex((s) => s.id === marke) : startsatz(id, track.segments, true));
  };
  const playBlock = (blockId: string) => {
    ensureTrack();
    tts.playBlock(blockId);
  };
  const onExpand = (blockId: string, open: boolean) => {
    const nx = new Set(expanded);
    open ? nx.add(blockId) : nx.delete(blockId);
    setExpanded(nx);
    if (trackIsMine) {
      const curId = t.track!.segments[t.index]?.id;
      const track = baueTrack(nx, t.track!.ohneStelle);
      tts.load(track, Math.max(0, track.segments.findIndex((s) => s.id === curId)), t.playing);
    }
  };
  const onTextClick = (e: React.MouseEvent) => {
    if (!trackIsMine) return;
    const seg = (e.target as HTMLElement).closest('[data-seg]') as HTMLElement | null;
    if (!seg || (e.target as HTMLElement).closest('button, a, input, .visual')) return;
    const i = t.track!.segments.findIndex((s) => s.id === seg.dataset.seg);
    if (i >= 0) tts.seek(i, true);
  };
  const complete = () => {
    const first = !p?.completed;
    saveProgress(id, { completed: true, satz: undefined, readBlocks: node.blocks.map((b) => b.id) });
    if (first) {
      record('lesson', { nodeId: id });
      sound('complete');
      
    }
  };

  const ergebnis = query.get('ergebnis');
  const zurFrage = () => {
    if (history.length > 1) return history.back();
    navigate(ergebnis ? `/exam?${new URLSearchParams({ ergebnis, bei: frage! })}` : state.runde ? rundenAdresse(state.runde) : '/', { replace: true });
  };

  return (
    <>
      <div style={{ position: 'sticky', top: 0, zIndex: 20 }}>
      <TopBar
        title={node.title}
        sub={jetzt ? plain(jetzt.text) : path.slice(0, -1).map((x) => x.title).join(' › ') || subject?.name}
        backTo={frage ? zurFrage : gesucht ? () => back(`/topic/${id}`) : `/topic/${id}`}
        right={
          <>
            {node.blocks.length > 0 && <button className="iconbtn" aria-label="Inhaltsverzeichnis" onClick={() => setToc(true)}><List size={21} /></button>}
            <button className="iconbtn" aria-label="Claude fragen" onClick={() => navigate(`/assistant?node=${id}`)}><Sparkles size={19} /></button>
            {node.blocks.length > 0 && (
              <button className={`btn sm ${trackIsMine && t.playing ? '' : 'primary'}`} onClick={listen} aria-label="Vorlesen">
                {trackIsMine && t.playing ? <Pause size={16} /> : <Headphones size={16} />}
                <span className="hide-sm">{trackIsMine && t.playing ? 'Pause' : 'Vorlesen'}</span>
              </button>
            )}
          </>
        }
      />
        <ProgressBar value={readable ? read / readable : 0} className="success" />
      </div>
      <div className="page narrow">
        {node.blocks.length === 0 ? (
          <Empty icon="book" title="Noch kein Lerninhalt" text="Schreibe den Inhalt selbst, übernimm ihn aus einem Material oder lass dir von Claude helfen." action={<button className="btn primary" onClick={() => navigate(`/edit/${id}`)}><Pencil size={16} /> Inhalt schreiben</button>} />
        ) : (
          <article className="lesson" ref={containerRef} onClick={onTextClick}>
            <div className="tiny muted bold" style={{ textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{subject?.name}</div>
            <h1 style={{ marginBottom: 18 }}><span className="seg" data-seg={`title-${id}`}>{node.title}</span></h1>
            {headings.length > 1 && (
              <details className="toc" open>
                <summary><List size={18} color="var(--accent)" /> <span className="grow">Inhalt</span><span className="tiny muted">{headings.length} Abschnitte</span></summary>
                {verzeichnis}
              </details>
            )}
            {node.blocks.map((b) => (
              <BlockView key={b.id} block={b} onPlay={playBlock} onExpand={onExpand} expanded={expanded.has(b.id)} />
            ))}
            {!frage && <div className="card" style={{ marginTop: 30, textAlign: 'center' }}>
              {p?.completed ? (
                <>
                  <CheckCircle2 size={40} color="var(--success)" />
                  <h2 style={{ margin: '8px 0 4px' }}>Lektion abgeschlossen</h2>
                  <p className="small muted">Festige das Gelernte jetzt mit Fragen und Karteikarten.</p>
                </>
              ) : (
                <>
                  <h2 style={{ marginBottom: 6 }}>Fertig gelesen?</h2>
                  <p className="small muted" style={{ marginBottom: 14 }}>Markiere die Lektion als gelernt – danach geht es mit den Fragen weiter.</p>
                  <button className="btn primary big" onClick={complete}><CheckCircle2 size={20} /> Lektion abschließen</button>
                </>
              )}
              <div className="row wrap" style={{ justifyContent: 'center', marginTop: 16 }}>
                {questions > 0 && <button className="btn" onClick={() => navigate(`/quiz/${id}`)}><Zap size={16} /> Quiz ({questions})</button>}
                {cards > 0 && <button className="btn" onClick={() => navigate(`/cards/${id}`)}><Brain size={16} /> Karten ({cards})</button>}
                <button className="btn" onClick={() => navigate(`/assistant?node=${id}`)}><Sparkles size={16} /> Claude fragen</button>
                {next && <button className="btn primary" onClick={() => { if (!p?.completed) complete(); navigate(`/learn/${next.id}`); }}>Weiter: {next.title} <ArrowRight size={16} /></button>}
              </div>
            </div>}
          </article>
        )}
      </div>
      {frage && (
        <div className="quiz-footer zur-frage">
          <div className="inner"><button className="btn primary big block" onClick={zurFrage}><ArrowLeft size={20} /> {ergebnis ? 'Zurück zur Auswertung' : 'Zurück zur Frage'}</button></div>
        </div>
      )}
      <Sheet open={toc} onClose={() => setToc(false)} title="Inhalt">
        <div className="toc" style={{ margin: 0 }}>{verzeichnis}</div>
        <div className="list" style={{ marginTop: 14 }}>
          {pages.length > 0 && <div className="list-item" onClick={() => navigate(`/pages/${id}`)}><ScanText size={18} /> Originalseiten ansehen</div>}
          <div className="list-item" onClick={() => navigate(`/edit/${id}`)}><Pencil size={18} /> Lektion bearbeiten</div>
        </div>
      </Sheet>
    </>
  );
}
