// Profil: Level, Statistiken (XP-Verlauf, Aktivitätskalender, Trefferquote), Erfolge, Prüfungen.
import { Award, Clock, Flame, Settings, Target, Zap } from 'lucide-react';
import { useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { ACHIEVEMENTS, dayKey, getStats, levelInfo } from '../lib/gamification';
import { allStats } from '../lib/progress';
import { IconTile, ProgressBar, Ring, TopBar, formatDuration } from '../components/ui';
import { Icon } from '../components/icons';

export function ProfilePage() {
  const app = useStore();
  const st = getStats();
  const lvl = levelInfo(st.totalXp);
  const all = allStats();
  const goal = app.profile.settings.dailyGoal;
  const days14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const k = dayKey(d.getTime());
    return { k, xp: st.days[k]?.xp ?? 0, label: d.toLocaleDateString('de-DE', { weekday: 'narrow' }) };
  });
  const maxXp = Math.max(goal, ...days14.map((d) => d.xp));
  // Heatmap: 16 Wochen
  const start = new Date();
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 15 * 7);
  const heat = Array.from({ length: 16 * 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const xp = st.days[dayKey(d.getTime())]?.xp ?? 0;
    return { xp, future: d.getTime() > Date.now(), label: d.toLocaleDateString('de-DE') };
  });
  const accuracy = st.total.answers ? st.total.correct / st.total.answers : 0;
  const unlocked = ACHIEVEMENTS.filter((a) => app.profile.achievements[a.id]).length;
  const subjects = Object.values(app.subjects);
  const exams = Object.values(app.exams);
  return (
    <>
      <TopBar title="Profil & Statistik" right={<button className="iconbtn" aria-label="Einstellungen" onClick={() => navigate('/settings')}><Settings size={20} /></button>} />
      <div className="page stack-lg">
        <div className="hero">
          <div className="row">
            <Ring value={lvl.progress} size={92} stroke={9} color="#ffcc4d">
              <div style={{ lineHeight: 1 }}>
                <div className="tiny" style={{ color: '#c9c2ff' }}>Level</div>
                <div style={{ fontSize: 28 }}>{lvl.level}</div>
              </div>
            </Ring>
            <div className="grow">
              <h1>{app.profile.settings.name || 'Lernende:r'}</h1>
              <div style={{ color: '#c9c2ff', fontWeight: 650 }}>{lvl.title}</div>
              <div className="small" style={{ color: '#c9c2ff', marginTop: 6 }}>{lvl.into}/{lvl.need} XP bis Level {lvl.level + 1}</div>
            </div>
          </div>
        </div>

        <div className="grid four">
          <div className="card center"><Zap color="var(--xp)" /><div className="bold" style={{ fontSize: 22 }}>{st.totalXp.toLocaleString('de-DE')}</div><div className="tiny muted">XP gesamt</div></div>
          <div className="card center"><Flame color="var(--streak)" /><div className="bold" style={{ fontSize: 22 }}>{st.streak}</div><div className="tiny muted">Tage Serie (Rekord {st.bestStreak})</div></div>
          <div className="card center"><Target color="var(--success)" /><div className="bold" style={{ fontSize: 22 }}>{Math.round(accuracy * 100)} %</div><div className="tiny muted">Trefferquote ({st.total.answers} Antworten)</div></div>
          <div className="card center"><Clock color="var(--accent-2)" /><div className="bold" style={{ fontSize: 22 }}>{formatDuration(st.total.seconds)}</div><div className="tiny muted">Lernzeit · {formatDuration(st.total.listenSeconds)} gehört</div></div>
        </div>

        <div className="card">
          <div className="card-title"><h3>XP der letzten 14 Tage</h3><span className="tiny muted">grün = Tagesziel ({goal} XP) erreicht</span></div>
          <div className="bars">
            {days14.map((d) => (
              <div key={d.k} className={`bar ${d.xp >= goal ? 'goal' : ''}`} title={`${d.k}: ${d.xp} XP`}>
                <div style={{ height: `${(d.xp / maxXp) * 100}%` }} />
                <span>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title"><h3>Lernkalender</h3><span className="tiny muted">16 Wochen</span></div>
          <div className="heatmap">
            {heat.map((h, i) => (
              <i key={i} title={`${h.label}: ${h.xp} XP`} style={{ background: h.future ? 'transparent' : h.xp === 0 ? undefined : `rgba(139,108,255,${Math.min(1, 0.25 + h.xp / (goal * 1.5))})` }} />
            ))}
          </div>
        </div>

        <div className="grid two">
          <div className="card">
            <div className="card-title"><h3>Nach Fach</h3></div>
            <div className="stack">
              {subjects.map((s) => {
                const b = st.bySubject[s.id];
                const acc = b?.answers ? b.correct / b.answers : null;
                return (
                  <div key={s.id}>
                    <div className="row between small"><span className="bold">{s.name}</span><span className="muted">{b?.xp ?? 0} XP · {acc === null ? '–' : `${Math.round(acc * 100)} % richtig`}</span></div>
                    <ProgressBar value={acc ?? 0} className="success" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card">
            <div className="card-title"><h3>Gesamtüberblick</h3></div>
            <div className="list small">
              <div className="row between" style={{ padding: '6px 0' }}><span>Abgeschlossene Lektionen</span><b>{st.total.lessons}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Gelesene Abschnitte</span><b>{st.total.sections}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Karten-Wiederholungen</span><b>{st.total.cards}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Gefestigte Karten</span><b>{all.matureCards}/{all.cards}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Sicher beherrschte Fragen</span><b>{all.mastered}/{all.questions}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Gelöste Übungsaufgaben</span><b>{st.total.exercises}</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Prüfungen (bestanden)</span><b>{exams.length} ({exams.filter((e) => e.passed).length})</b></div>
              <div className="row between" style={{ padding: '6px 0' }}><span>Beste Kombo</span><b>{st.total.maxCombo}</b></div>
            </div>
          </div>
        </div>

        <div>
          <div className="section-head"><h2><Award size={18} style={{ verticalAlign: -3 }} /> Erfolge</h2><span className="small muted">{unlocked}/{ACHIEVEMENTS.length}</span></div>
          <div className="grid four">
            {ACHIEVEMENTS.map((a) => {
              const got = app.profile.achievements[a.id];
              return (
                <div key={a.id} className={`achievement ${got ? '' : 'locked'}`}>
                  <div className={`medal ${a.tier}`}><Icon name={a.icon} size={26} /></div>
                  <div className="small bold">{a.title}</div>
                  <div className="tiny muted">{a.desc}</div>
                  {got && <div className="tiny" style={{ color: 'var(--success)', marginTop: 4 }}>{new Date(got).toLocaleDateString('de-DE')}</div>}
                </div>
              );
            })}
          </div>
        </div>

        <button className="card click" style={{ width: '100%' }} onClick={() => navigate('/settings')}>
          <div className="row">
            <IconTile icon="compass" color="#4f8cff" />
            <div className="grow" style={{ textAlign: 'left' }}>
              <div className="bold">Einstellungen</div>
              <div className="small muted">Tagesziel, Vorlesen, KI-Assistent, Synchronisation, Datensicherung</div>
            </div>
          </div>
        </button>
      </div>
    </>
  );
}
