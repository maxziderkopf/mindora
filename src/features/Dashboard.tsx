// Startseite: ein großer Knopf zum Weiterlernen, darunter höchstens drei Dinge für heute.
import { AlertTriangle, Brain, ChevronRight, Play, Settings, Timer } from 'lucide-react';
import { updateSettings, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { todayStats } from '../lib/activity';
import { allStats, nextStep, schoolStats } from '../lib/progress';
import { IconTile, MasteryBar, MenuButton, Switch } from '../components/ui';

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Gute Nacht' : h < 11 ? 'Guten Morgen' : h < 17 ? 'Hallo' : h < 22 ? 'Guten Abend' : 'Noch wach';
}

export function Dashboard() {
  const app = useStore();
  const all = allStats();
  const today = todayStats();
  const step = nextStep();
  const name = app.profile.settings.name;
  // „Nur Schulfächer“ gibt es nur, wenn beides da ist: Stoff für die Schule und anderer
  const schule = schoolStats();
  const schulstoff = schule.questions + schule.cards;
  const schalter = schulstoff > 0 && schulstoff < all.questions + all.cards;
  const nurSchule = schalter && app.profile.settings.nurSchule;
  const kurz = nurSchule ? schule : all;
  const scope = nurSchule ? 'schule' : 'all';
  return (
    <div className="page narrow stack-lg">
      <div className="row">
        <MenuButton />
        <h1 className="grow">{greeting()}{name ? `, ${name}` : ''}</h1>
        <button className="iconbtn" aria-label="Einstellungen" onClick={() => navigate('/settings')}><Settings size={21} /></button>
      </div>

      {step ? (
        <button className="start-card" onClick={() => navigate(step.route)}>
          <div className="eyebrow">Hier geht es weiter</div>
          <h2>{step.title}</h2>
          <div className="small" style={{ color: '#b9d2ff' }}>{step.detail}</div>
          <span className="btn primary big block"><Play size={18} fill="currentColor" /> {step.action}</span>
        </button>
      ) : (
        <div className="card">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <IconTile icon="sparkles" color="#4d8dff" />
            <div className="grow">
              <div className="bold">Bereit für deinen Stoff</div>
              <div className="small muted" style={{ marginTop: 4 }}>
                Schreib in Claude <b>/mindora</b> und schick deine Seiten dazu. Claude macht daraus Lektionen, Fragen und Karteikarten, und die Seiten selbst kannst du hier auch lesen.
              </div>
              <button className="btn sm" style={{ marginTop: 12 }} onClick={() => navigate('/subjects?new=1')}>Selbst ein Fach anlegen</button>
            </div>
          </div>
        </div>
      )}

      {all.questions + all.cards > 0 && (
        <div>
          <div className="section-head">
            <h2>Kurz üben</h2>
            {schalter && <Switch checked={nurSchule} onChange={(v) => updateSettings({ nurSchule: v })} label={<span className="small muted">Nur Schulfächer</span>} />}
          </div>
          <div className="rows">
            {kurz.questions > 0 && (
              <button className="rowitem" onClick={() => navigate(`/quiz/${scope}?mode=mixed`)}>
                <Timer size={20} color="var(--accent)" />
                <div className="grow"><div className="t">10 Fragen gemischt</div><div className="d">Neues und Schwieriges zuerst</div></div>
                <ChevronRight size={18} />
              </button>
            )}
            {kurz.cards > 0 && (
              <button className="rowitem" onClick={() => navigate(`/cards/${scope}`)}>
                <Brain size={20} color="var(--accent)" />
                <div className="grow"><div className="t">Karteikarten</div><div className="d">{kurz.dueCards ? `${kurz.dueCards} zum Wiederholen` : `${kurz.newCards} neue`}</div></div>
                <ChevronRight size={18} />
              </button>
            )}
            {kurz.wrong > 0 && (
              <button className="rowitem" onClick={() => navigate(`/quiz/${scope}?mode=mistakes`)}>
                <AlertTriangle size={20} color="var(--error)" />
                <div className="grow"><div className="t">Fehler noch einmal üben</div><div className="d">{kurz.wrong} {kurz.wrong === 1 ? 'Frage' : 'Fragen'} zuletzt falsch</div></div>
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {all.questions > 0 && (
        <button className="card click" style={{ width: '100%', textAlign: 'left' }} onClick={() => navigate('/profile')}>
          <div className="row between" style={{ marginBottom: 10 }}>
            <span className="bold">{all.mastered} von {all.questions} Fragen sicher</span>
            {today.answers > 0 && <span className="tiny muted">heute {today.answers} beantwortet</span>}
          </div>
          <MasteryBar mastered={all.mastered} once={all.once} wrong={all.wrong} total={all.questions} />
        </button>
      )}
    </div>
  );
}
