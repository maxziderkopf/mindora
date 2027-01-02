// „Üben“: oben wählen, was drankommt (alles, ein Fach oder ein Klausurthema), darunter alle Übungsarten.
import { AlertTriangle, Brain, ChevronRight, FolderOpen, GraduationCap, Headphones, PencilRuler, Sparkle, Zap } from 'lucide-react';
import { childrenOf, lessonOrder, scopeNodeIds, useStore } from '../lib/store';
import { navigate, useRoute } from '../lib/router';
import { allStats, nodeStats, subjectStats, weaknesses } from '../lib/progress';
import { angefangeneRunde, holePruefung, rundenAdresse } from '../lib/offen';
import { hoerkapitel } from '../lib/hoeren';
import { hoereKapitel } from '../lib/tts';
import { Empty, TopBar } from '../components/ui';

/** Hörmodus: weiter, wo das Vorlesen stehen blieb, sonst ab der ersten ungelesenen Lektion der Reihe nach. */
function listen(lessons: string[]) {
  const start = hoerkapitel(lessons);
  if (!start) return;
  hoereKapitel(start);
  navigate(`/learn/${start}`);
}

export function ReviewPage() {
  const app = useStore();
  const route = useRoute();
  const wunsch = route.query.get('scope') ?? 'all';
  const scope = app.subjects[wunsch] || app.nodes[wunsch] ? wunsch : 'all';
  const st = scope === 'all' ? allStats() : app.subjects[scope] ? subjectStats(scope) : nodeStats(scope);
  const subjects = Object.values(app.subjects).filter((s) => scopeNodeIds(s.id).length).sort((a, b) => a.order - b.order);
  const ids = new Set(scopeNodeIds(scope));
  const lessons = subjects.flatMap((s) => lessonOrder(s.id)).filter((n) => ids.has(n.id) && n.blocks.length).map((n) => n.id);
  const weak = weaknesses(30).filter((w) => ids.has(w.node.id)).slice(0, 3);
  const eigene = Object.values(app.materials).filter((m) => !m.remote).length;
  const fresh = st.questions - st.seen;
  const runde = angefangeneRunde(scope);
  const wege = [
    { icon: Zap, t: 'Fragen', d: runde ? 'angefangen' : `${st.mastered} von ${st.questions} sicher`, to: runde ? rundenAdresse(runde) : `/quiz/${scope}`, off: !st.questions },
    { icon: Brain, t: 'Karteikarten', d: `${st.dueCards} fällig, ${st.newCards} neu`, to: `/cards/${scope}`, off: !st.cards },
    { icon: AlertTriangle, t: 'Fehler', d: st.wrong ? `${st.wrong} zuletzt falsch` : 'keine offen', to: `/quiz/${scope}?mode=mistakes`, off: !st.wrong },
    { icon: Sparkle, t: 'Neue Fragen', d: fresh ? `${fresh} noch nie gesehen` : 'alle gesehen', to: `/quiz/${scope}?mode=new`, off: !fresh },
    { icon: GraduationCap, t: 'Prüfung', d: holePruefung(scope === 'all' ? null : scope) ? 'angefangen' : 'Mit Zeitlimit', to: scope === 'all' ? '/exam' : `/exam?scope=${scope}`, off: st.questions < 3 },
    { icon: Headphones, t: 'Anhören', d: lessons.some((id) => app.progress[id]?.satz) ? 'angefangen' : `${lessons.length} Lektionen`, go: () => listen(lessons), off: !lessons.length },
    { icon: PencilRuler, t: 'Aufgaben', d: st.exercises ? `${st.exercises} mit Lösungsweg` : 'keine', to: `/practice/${scope}`, off: !st.exercises },
    { icon: FolderOpen, t: 'Eigenes Material', d: eigene ? `${eigene} Dokumente` : 'Hochladen', to: '/materials', off: false },
  ];
  if (!subjects.length)
    return (
      <>
        <TopBar title="Üben" />
        <div className="page narrow"><Empty icon="target" title="Noch nichts zum Üben" text="Sobald ein Fach mit Stoff da ist, kannst du hier Fragen, Karten und Prüfungen starten." action={<button className="btn" onClick={() => navigate('/subjects')}>Zu den Fächern</button>} /></div>
      </>
    );
  return (
    <>
      <TopBar title="Üben" />
      <div className="page narrow stack-lg">
        <select className="select" aria-label="Was willst du üben?" value={scope} onChange={(e) => navigate(e.target.value === 'all' ? '/review' : `/review?scope=${e.target.value}`, { replace: true })}>
          <option value="all">Alles gemischt</option>
          {subjects.map((s) => (
            <optgroup key={s.id} label={s.name}>
              <option value={s.id}>{s.name} (ganzes Fach)</option>
              {childrenOf(s.id, null).filter((n) => !n.archived).map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
            </optgroup>
          ))}
          {app.nodes[scope]?.parentId && <option value={scope}>{app.nodes[scope].title}</option>}
        </select>
        <div className="tiles">
          {wege.map((w) => (
            <button key={w.t} className="tile" disabled={w.off} onClick={() => (w.go ? w.go() : navigate(w.to!))}><w.icon size={21} /><div><div className="t">{w.t}</div><div className="d">{w.d}</div></div></button>
          ))}
        </div>
        {weak.length > 0 && (
          <div>
            <div className="section-head"><h2>Das sitzt noch nicht</h2></div>
            <div className="rows">
              {weak.map((w) => (
                <button key={w.node.id} className="rowitem" onClick={() => navigate(`/quiz/${w.node.id}`)}>
                  <div className="grow"><div className="t">{w.node.title}</div><div className="d">{w.reason}</div></div>
                  <ChevronRight size={18} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
