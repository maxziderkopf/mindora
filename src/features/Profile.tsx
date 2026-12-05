// Fortschritt: Lernstand pro Thema (Fahrschul-Balken), Trefferquote, Lernzeit, Aktivität, Prüfungen.
import { CheckCircle2, Clock, Settings, Target, XCircle, ListChecks } from 'lucide-react';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { dayKey, getStats } from '../lib/activity';
import { allStats, subjectStats } from '../lib/progress';
import { IconTile, MasteryBar, TopBar, formatDuration, relTime } from '../components/ui';

export function ProfilePage() {
  const app = useStore();
  const st = getStats();
  const all = allStats();
  const days14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const k = dayKey(d.getTime());
    return { k, n: st.days[k]?.answers ?? 0, ok: st.days[k]?.correct ?? 0, label: d.toLocaleDateString('de-DE', { weekday: 'narrow' }) };
  });
  const maxN = Math.max(10, ...days14.map((d) => d.n));
  const accuracy = st.total.answers ? st.total.correct / st.total.answers : 0;
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const exams = Object.values(app.exams).sort((a, b) => b.ts - a.ts);
  const readiness = all.questions ? Math.round((all.mastered / all.questions) * 100) : 0;
  return (
    <>
      <TopBar title="Fortschritt" right={<button className="iconbtn" aria-label="Einstellungen" onClick={() => navigate('/settings')}><Settings size={20} /></button>} />
      <div className="page stack-lg">
        <div className="hero">
          <div className="small" style={{ color: '#c9c2ff', fontWeight: 650 }}>Gesamter Lernstand</div>
          <div className="readiness" style={{ marginTop: 6 }}>{readiness} %</div>
          <div className="small" style={{ color: '#c9c2ff', margin: '4px 0 14px' }}>{all.mastered} von {all.questions} Fragen sicher · {all.matureCards} von {all.cards} Karten gefestigt</div>
          <MasteryBar mastered={all.mastered} once={all.once} wrong={all.wrong} total={all.questions} legend thick />
        </div>

        <div className="grid four">
          <div className="card center"><ListChecks color="var(--accent-2)" /><div className="bold" style={{ fontSize: 22 }}>{st.total.answers.toLocaleString('de-DE')}</div><div className="tiny muted">Fragen beantwortet</div></div>
          <div className="card center"><Target color="var(--success)" /><div className="bold" style={{ fontSize: 22 }}>{Math.round(accuracy * 100)} %</div><div className="tiny muted">Trefferquote</div></div>
          <div className="card center"><Clock color="var(--accent)" /><div className="bold" style={{ fontSize: 22 }}>{formatDuration(st.total.seconds)}</div><div className="tiny muted">Lernzeit · {formatDuration(st.total.listenSeconds)} gehört</div></div>
          <div className="card center"><CheckCircle2 color="var(--warning)" /><div className="bold" style={{ fontSize: 22 }}>{st.total.examsPassed}/{st.total.exams}</div><div className="tiny muted">Prüfungen bestanden</div></div>
        </div>

        <div>
          <div className="section-head"><h2>Lernstand nach Thema</h2></div>
          <div className="stack">
            {subjects.map((s) => {
              const ss = subjectStats(s.id);
              const b = st.bySubject[s.id];
              const pct = ss.questions ? Math.round((ss.mastered / ss.questions) * 100) : 0;
              return (
                <button key={s.id} className="card click" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate(`/subject/${s.id}`)}>
                  <div className="row" style={{ marginBottom: 10 }}>
                    <IconTile icon={s.icon} color={s.color} size="sm" />
                    <div className="grow">
                      <div className="bold">{s.name}</div>
                      <div className="tiny muted">
                        {b?.answers ? `${Math.round((b.correct / b.answers) * 100)} % richtig · ` : ''}
                        {b?.seconds ? `${formatDuration(b.seconds)} gelernt · ` : ''}
                        {ss.readBlocks}/{ss.blocks} Abschnitte gelesen
                      </div>
                    </div>
                    <span className="bold">{pct} %</span>
                  </div>
                  <MasteryBar mastered={ss.mastered} once={ss.once} wrong={ss.wrong} total={ss.questions} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Beantwortete Fragen – letzte 14 Tage</h3><span className="tiny muted">grün = richtig</span></div>
          <div className="bars">
            {days14.map((d) => (
              <div key={d.k} className="bar" title={`${d.k}: ${d.n} Fragen, ${d.ok} richtig`}>
                <div style={{ height: `${(d.n / maxN) * 100}%`, background: d.n ? `linear-gradient(180deg, #2fd38c ${d.n ? (d.ok / d.n) * 100 : 0}%, #ff5c7a ${d.n ? (d.ok / d.n) * 100 : 0}%)` : undefined }} />
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Überblick</h3></div>
          <div className="small">
            <div className="row between" style={{ padding: '6px 0' }}><span>Gelesene Lektionen</span><b>{st.total.lessons}</b></div>
            <div className="row between" style={{ padding: '6px 0' }}><span>Gelesene Abschnitte</span><b>{st.total.sections}</b></div>
            <div className="row between" style={{ padding: '6px 0' }}><span>Karten-Wiederholungen</span><b>{st.total.cards}</b></div>
            <div className="row between" style={{ padding: '6px 0' }}><span>Gelöste Übungsaufgaben</span><b>{st.total.exercises}</b></div>
            <div className="row between" style={{ padding: '6px 0' }}><span>Offene Fehler (Fehlerkiste)</span><b>{all.wrong}</b></div>
          </div>
        </div>

        {exams.length > 0 && (
          <div>
            <div className="section-head"><h2>Prüfungssimulationen</h2><a href="#/exam">Neue Prüfung</a></div>
            <div className="card flat" style={{ padding: 6 }}>
              <div className="list">
                {exams.slice(0, 8).map((e) => (
                  <div key={e.id} className="list-item" style={{ cursor: 'default' }}>
                    {e.passed ? <CheckCircle2 size={20} color="var(--success)" /> : <XCircle size={20} color="var(--error)" />}
                    <div className="grow">
                      <div className="small bold ellipsis">{e.title}</div>
                      <div className="tiny muted">{relTime(e.ts)} · {e.points}/{e.maxPoints} Punkte</div>
                    </div>
                    <span className={`chip ${e.passed ? 'success' : 'error'}`}>{e.percent} %</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <button className="card click" style={{ width: '100%' }} onClick={() => navigate('/settings')}>
          <div className="row">
            <IconTile icon="compass" color="#4f8cff" />
            <div className="grow" style={{ textAlign: 'left' }}>
              <div className="bold">Einstellungen</div>
              <div className="small muted">Vorlesen, KI-Assistent, Synchronisation, Datensicherung</div>
            </div>
          </div>
        </button>
      </div>
    </>
  );
}
