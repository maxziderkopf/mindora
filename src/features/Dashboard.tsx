// Startseite: Begrüßung, Tagesziel, Serie, Weitermachen, Aufgaben, Fächer, Empfehlungen.
import { ArrowRight, BookOpen, Brain, Flame, Heart, Play, Star, Target, Zap, AlertTriangle, Sparkles } from 'lucide-react';
import { state, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { dailyQuests, dayKey, getStats, levelInfo, todayStats, weeklyQuests } from '../lib/gamification';
import { allStats, subjectStats, suggestions } from '../lib/progress';
import { IconTile, ProgressBar, Ring, relTime } from '../components/ui';
import { Icon } from '../components/icons';

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : h < 22 ? 'Guten Abend' : 'Noch wach';
}

export function Dashboard() {
  const app = useStore();
  const st = getStats();
  const today = todayStats();
  const lvl = levelInfo(st.totalXp);
  const goal = app.profile.settings.dailyGoal;
  const all = allStats();
  const last = app.profile.lastPosition;
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const favorites = Object.values(app.nodes).filter((n) => n.favorite);
  const difficult = Object.values(app.nodes).filter((n) => n.difficult);
  const sugg = suggestions().filter((s) => s.kind !== 'continue').slice(0, 3);
  const mistakes = Object.values(app.qstats).filter((s) => !s.lastCorrect && app.questions[s.id]).length;

  // Wochenstreifen Mo–So
  const now = new Date();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const k = dayKey(d.getTime());
    return { label: 'MDMDFSS'[i], on: (st.days[k]?.xp ?? 0) > 0, today: k === dayKey() };
  });

  return (
    <div className="page stack-lg">
      <section className="hero">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="small" style={{ color: '#c9c2ff', fontWeight: 650 }}>{greeting()}{app.profile.settings.name ? `, ${app.profile.settings.name}` : ''} 👋</div>
            <h1 style={{ marginTop: 4 }}>{today.xp >= goal ? 'Tagesziel geschafft!' : st.streak > 0 && !st.activeToday ? 'Halte deine Serie am Leben!' : 'Bereit zum Lernen?'}</h1>
            <div className="row wrap" style={{ marginTop: 12, gap: 8 }}>
              <span className="chip xp"><Zap size={14} /> {st.totalXp.toLocaleString('de-DE')} XP</span>
              <span className="chip"><Star size={14} /> Level {lvl.level} · {lvl.title}</span>
            </div>
          </div>
          <Ring value={today.xp / goal} size={88} stroke={9} color={today.xp >= goal ? '#2fd38c' : 'url(#ringGrad)'}>
            <div style={{ lineHeight: 1.1 }}>
              <div style={{ fontSize: 20 }}>{today.xp}</div>
              <div className="tiny muted">/ {goal} XP</div>
            </div>
          </Ring>
        </div>
        <div style={{ marginTop: 16 }}>
          <div className="row between tiny" style={{ marginBottom: 6, color: '#c9c2ff' }}>
            <span>Level {lvl.level}</span>
            <span>{lvl.into} / {lvl.need} XP bis Level {lvl.level + 1}</span>
          </div>
          <ProgressBar value={lvl.progress} className="xp" />
        </div>
      </section>

      {last && (
        <button className="card click glow" style={{ width: '100%', textAlign: 'left', ['--glow' as any]: 'rgba(79,140,255,0.3)' }} onClick={() => navigate(last.route)}>
          <div className="row">
            <div className="icon-tile" style={{ ['--c' as any]: '#4f8cff' }}>
              <Play size={22} fill="currentColor" />
            </div>
            <div className="grow">
              <div className="tiny muted bold" style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}>Weitermachen · {relTime(last.ts)}</div>
              <div className="bold ellipsis">{last.label}</div>
              {last.sub && <div className="small muted ellipsis">{last.sub}</div>}
            </div>
            <ArrowRight size={20} className="muted" />
          </div>
        </button>
      )}

      <div className="grid two">
        <div className="card">
          <div className="card-title">
            <span className={`streak-flame ${st.activeToday ? '' : 'cold'}`}>🔥</span>
            <div className="grow">
              <h3>{st.streak} {st.streak === 1 ? 'Tag' : 'Tage'} Lernserie</h3>
              <div className="tiny muted">Rekord: {st.bestStreak} Tage</div>
            </div>
          </div>
          <div className="week-dots">
            {week.map((d, i) => (
              <div key={i}>
                <span className={`${d.on ? 'on' : ''} ${d.today ? 'today' : ''}`}>{d.on ? <Flame size={14} /> : ''}</span>
                {d.label}
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-title">
            <Target size={20} color="var(--accent)" />
            <h3>Tagesaufgaben</h3>
            <span className="tiny muted">{dailyQuests().filter((q) => q.done).length}/3</span>
          </div>
          {dailyQuests().map((q) => (
            <div key={q.key} className={`quest ${q.done ? 'done' : ''}`}>
              <IconTile icon={q.done ? 'check' : q.icon} color={q.done ? '#2fd38c' : '#ffcc4d'} size="sm" />
              <div className="grow">
                <div className="small bold">{q.label}</div>
                <ProgressBar value={q.progress / q.target} className={q.done ? 'success' : ''} />
              </div>
              <span className="chip xp tiny">+{q.xp}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid three">
        <button className="mode-tile" style={{ ['--c' as any]: '#8b6cff' }} onClick={() => navigate('/cards/all')}>
          <div className="row between">
            <Brain size={24} color="#8b6cff" />
            {all.dueCards > 0 && <span className="count-badge">{all.dueCards}</span>}
          </div>
          <div className="t">Karten wiederholen</div>
          <div className="d">{all.dueCards ? `${all.dueCards} Karten sind fällig` : 'Heute nichts fällig – neue Karten lernen'}</div>
        </button>
        <button className="mode-tile" style={{ ['--c' as any]: '#ff5c7a' }} onClick={() => navigate('/quiz/all?mode=mistakes')} disabled={!mistakes}>
          <div className="row between">
            <AlertTriangle size={24} color="#ff5c7a" />
            {mistakes > 0 && <span className="count-badge">{mistakes}</span>}
          </div>
          <div className="t">Fehlerkiste</div>
          <div className="d">{mistakes ? 'Falsch beantwortete Fragen erneut üben' : 'Keine offenen Fehler 🎉'}</div>
        </button>
        <button className="mode-tile" style={{ ['--c' as any]: '#2fd38c' }} onClick={() => navigate('/quiz/all?mode=mixed')}>
          <Zap size={24} color="#2fd38c" />
          <div className="t">Schnelles Quiz</div>
          <div className="d">10 gemischte Fragen aus allen Fächern</div>
        </button>
      </div>

      <div>
        <div className="section-head">
          <h2>Deine Fächer</h2>
          <a href="#/subjects">Alle verwalten</a>
        </div>
        <div className="grid two">
          {subjects.map((s) => {
            const ss = subjectStats(s.id);
            return (
              <button key={s.id} className="card click subject-card" style={{ textAlign: 'left' }} onClick={() => navigate(`/subject/${s.id}`)}>
                <div className="row">
                  <IconTile icon={s.icon} color={s.color} />
                  <div className="grow">
                    <h3 className="ellipsis">{s.name}</h3>
                    <div className="tiny muted">
                      {Object.values(app.nodes).filter((n) => n.subjectId === s.id && !n.parentId).length} Themen · {ss.questions} Fragen · {ss.cards} Karten
                    </div>
                  </div>
                  <span className="bold small">{Math.round(ss.progress * 100)} %</span>
                </div>
                <ProgressBar value={ss.progress} />
                {ss.dueCards > 0 && <span className="chip tiny" style={{ alignSelf: 'flex-start' }}><Brain size={12} /> {ss.dueCards} fällig</span>}
              </button>
            );
          })}
          <button className="card click" style={{ borderStyle: 'dashed', display: 'grid', placeItems: 'center', minHeight: 110, color: 'var(--muted)' }} onClick={() => navigate('/subjects?new=1')}>
            <div className="center">
              <div style={{ fontSize: 26, lineHeight: 1 }}>＋</div>
              <div className="small bold">Neues Fach</div>
            </div>
          </button>
        </div>
      </div>

      {sugg.length > 0 && (
        <div>
          <div className="section-head">
            <h2>Empfohlen für dich</h2>
            <a href="#/assistant">Assistent fragen</a>
          </div>
          <div className="card flat" style={{ padding: 6 }}>
            <div className="list">
              {sugg.map((s, i) => (
                <div key={i} className="list-item" onClick={() => navigate(s.route)}>
                  <IconTile icon={s.kind === 'review' ? 'brain' : s.kind === 'mistakes' ? 'target' : s.kind === 'weak' ? 'activity' : 'sparkles'} color={s.kind === 'weak' ? '#ff8a3d' : '#8b6cff'} size="sm" />
                  <div className="grow">
                    <div className="bold small">{s.title}</div>
                    <div className="tiny muted">{s.detail}</div>
                  </div>
                  <ArrowRight size={16} className="muted" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {(favorites.length > 0 || difficult.length > 0) && (
        <div className="grid two">
          {favorites.length > 0 && (
            <div className="card">
              <div className="card-title">
                <Heart size={18} color="#ff5c8a" fill="#ff5c8a" />
                <h3>Favoriten</h3>
              </div>
              <div className="list">
                {favorites.slice(0, 6).map((n) => (
                  <div key={n.id} className="list-item" onClick={() => navigate(`/topic/${n.id}`)}>
                    <BookOpen size={16} className="muted" />
                    <span className="grow small bold ellipsis">{n.title}</span>
                    <span className="tiny muted">{state.subjects[n.subjectId]?.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {difficult.length > 0 && (
            <div className="card">
              <div className="card-title">
                <AlertTriangle size={18} color="#ffb547" />
                <h3>Schwierige Themen</h3>
              </div>
              <div className="list">
                {difficult.slice(0, 6).map((n) => (
                  <div key={n.id} className="list-item" onClick={() => navigate(`/topic/${n.id}`)}>
                    <Icon name="activity" size={16} className="muted" />
                    <span className="grow small bold ellipsis">{n.title}</span>
                    <span className="tiny muted">{state.subjects[n.subjectId]?.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-title">
          <Sparkles size={18} color="var(--xp)" />
          <h3>Wochenaufgaben</h3>
        </div>
        {weeklyQuests().map((q) => (
          <div key={q.key} className={`quest ${q.done ? 'done' : ''}`}>
            <IconTile icon={q.done ? 'check' : q.icon} color={q.done ? '#2fd38c' : '#8b6cff'} size="sm" />
            <div className="grow">
              <div className="small bold">{q.label}</div>
              <div className="row" style={{ gap: 8 }}>
                <ProgressBar value={q.progress / q.target} className={`grow ${q.done ? 'success' : ''}`} />
                <span className="tiny muted">{q.progress}/{q.target}</span>
              </div>
            </div>
            <span className="chip xp tiny">+{q.xp}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
