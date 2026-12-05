// Startseite im Stil einer Fahrschul-App: Lernstand, Weitermachen, schnelle Lernwege, Themen, Empfehlungen.
import { AlertTriangle, ArrowRight, BookOpen, Brain, GraduationCap, Heart, Play, Sparkles, Zap } from 'lucide-react';
import { state, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { todayStats } from '../lib/activity';
import { allStats, subjectStats, suggestions } from '../lib/progress';
import { IconTile, MasteryBar, relTime } from '../components/ui';
import { Icon } from '../components/icons';

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : h < 22 ? 'Guten Abend' : 'Noch wach';
}

export function Dashboard() {
  const app = useStore();
  const all = allStats();
  const today = todayStats();
  const last = app.profile.lastPosition;
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const favorites = Object.values(app.nodes).filter((n) => n.favorite);
  const difficult = Object.values(app.nodes).filter((n) => n.difficult);
  const sugg = suggestions().filter((s) => s.kind !== 'continue').slice(0, 3);
  const fresh = all.questions - all.seen;
  const readiness = all.questions ? Math.round((all.mastered / all.questions) * 100) : 0;

  return (
    <div className="page stack-lg">
      <section className="hero">
        <div className="small" style={{ color: '#c9c2ff', fontWeight: 650 }}>
          {greeting()}{app.profile.settings.name ? `, ${app.profile.settings.name}` : ''} 👋
        </div>
        <div className="row between" style={{ marginTop: 10, alignItems: 'flex-end' }}>
          <div>
            <div className="readiness">{readiness} %</div>
            <div className="small" style={{ color: '#c9c2ff', marginTop: 4 }}>
              der Fragen sicher beherrscht ({all.mastered} von {all.questions})
            </div>
          </div>
          {today.answers > 0 && (
            <div className="tiny" style={{ color: '#c9c2ff', textAlign: 'right' }}>
              Heute {today.answers} Fragen
              <br />
              {Math.round((today.correct / today.answers) * 100)} % richtig
            </div>
          )}
        </div>
        <div style={{ marginTop: 14 }}>
          <MasteryBar mastered={all.mastered} once={all.once} wrong={all.wrong} total={all.questions} legend thick />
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

      {subjects.length === 0 && (
        <div className="card" style={{ borderColor: 'rgba(139,108,255,0.45)' }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <IconTile icon="sparkles" color="#8b6cff" />
            <div className="grow">
              <div className="bold">Bereit für deinen Stoff</div>
              <div className="small muted" style={{ marginTop: 4 }}>
                Schreib in Claude <b>/mindora</b> und was du lernen willst – Fotos, Notizen oder einfach das Thema. Claude macht daraus Lektionen,
                Quizfragen und Karteikarten, und beim nächsten Öffnen sind sie hier.
              </div>
              <div className="row wrap" style={{ marginTop: 10 }}>
                <button className="btn sm ghost" onClick={() => navigate('/subjects?new=1')}>Selbst ein Thema anlegen</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid tiles2">
        <button className="mode-tile" style={{ ['--c' as any]: '#ff5c7a' }} onClick={() => navigate('/quiz/all?mode=mistakes')} disabled={!all.wrong}>
          <div className="row between">
            <AlertTriangle size={24} color="#ff5c7a" />
            {all.wrong > 0 && <span className="count-badge">{all.wrong}</span>}
          </div>
          <div className="t">Fehlerkiste</div>
          <div className="d">{all.wrong ? 'Falsch beantwortete Fragen so lange üben, bis sie sitzen' : 'Keine offenen Fehler'}</div>
        </button>
        <button className="mode-tile" style={{ ['--c' as any]: '#2fd38c' }} onClick={() => navigate('/quiz/all?mode=new')} disabled={!fresh}>
          <div className="row between">
            <Sparkles size={24} color="#2fd38c" />
            {fresh > 0 && <span className="chip tiny">{fresh}</span>}
          </div>
          <div className="t">Neue Fragen</div>
          <div className="d">{fresh ? `${fresh} Fragen hast du noch nie beantwortet` : all.questions ? 'Alle Fragen schon gesehen' : 'Noch keine Fragen'}</div>
        </button>
        <button className="mode-tile" style={{ ['--c' as any]: '#8b6cff' }} onClick={() => navigate('/cards/all')}>
          <div className="row between">
            <Brain size={24} color="#8b6cff" />
            {all.dueCards > 0 && <span className="count-badge">{all.dueCards}</span>}
          </div>
          <div className="t">Karten wiederholen</div>
          <div className="d">{all.dueCards ? `${all.dueCards} Karten sind fällig` : 'Heute nichts fällig – neue Karten lernen'}</div>
        </button>
        <button className="mode-tile" style={{ ['--c' as any]: '#ffb547' }} onClick={() => navigate('/exam')}>
          <GraduationCap size={24} color="#ffb547" />
          <div className="t">Prüfung simulieren</div>
          <div className="d">Zufällige Fragen mit Zeitlimit und Auswertung</div>
        </button>
      </div>

      <div>
        <div className="section-head">
          <h2>Deine Themen</h2>
          <a href="#/subjects">Alle verwalten</a>
        </div>
        <div className="grid two">
          {subjects.map((s) => {
            const ss = subjectStats(s.id);
            const pct = ss.questions ? Math.round((ss.mastered / ss.questions) * 100) : 0;
            return (
              <button key={s.id} className="card click subject-card" style={{ textAlign: 'left' }} onClick={() => navigate(`/subject/${s.id}`)}>
                <div className="row">
                  <IconTile icon={s.icon} color={s.color} />
                  <div className="grow">
                    <h3 className="ellipsis">{s.name}</h3>
                    <div className="tiny muted">
                      {ss.questions} Fragen · {ss.cards} Karten{ss.dueCards ? ` · ${ss.dueCards} fällig` : ''}
                    </div>
                  </div>
                  <span className="bold small">{pct} %</span>
                </div>
                <MasteryBar mastered={ss.mastered} once={ss.once} wrong={ss.wrong} total={ss.questions} />
              </button>
            );
          })}
          <button className="card click" style={{ borderStyle: 'dashed', display: 'grid', placeItems: 'center', minHeight: 110, color: 'var(--muted)' }} onClick={() => navigate('/subjects?new=1')}>
            <div className="center">
              <div style={{ fontSize: 26, lineHeight: 1 }}>＋</div>
              <div className="small bold">Neues Thema</div>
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
                <h3>Schwierige Kapitel</h3>
              </div>
              <div className="list">
                {difficult.slice(0, 6).map((n) => (
                  <div key={n.id} className="list-item" onClick={() => navigate(`/quiz/${n.id}`)}>
                    <Icon name="activity" size={16} className="muted" />
                    <span className="grow small bold ellipsis">{n.title}</span>
                    <Zap size={14} className="muted" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
