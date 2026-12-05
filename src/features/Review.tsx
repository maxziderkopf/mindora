// "Üben"-Zentrale: Wiederholung, Fehlerkiste, Prüfung, Übungsaufgaben, Hörmodus und Material.
import { AlertTriangle, Brain, FolderOpen, GraduationCap, Headphones, PencilRuler, Zap, Play } from 'lucide-react';
import { lessonOrder, state, useStore } from '../lib/store';
import { navigate } from '../lib/router';
import { allStats, subjectStats, weaknesses } from '../lib/progress';
import { buildLessonTrack, tts, type TtsTrack } from '../lib/tts';
import { IconTile, ProgressBar, TopBar } from '../components/ui';

/** Hörmodus: alle Lektionen eines Themas nacheinander als eine Playlist. */
export function listenSubject(subjectId: string) {
  const lessons = lessonOrder(subjectId).filter((n) => n.blocks.length);
  if (!lessons.length) return;
  const start = lessons.find((n) => !state.progress[n.id]?.completed) ?? lessons[0];
  const track: TtsTrack = buildLessonTrack(start);
  tts.load(track);
  navigate(`/learn/${start.id}`);
}

export function ReviewPage() {
  const app = useStore();
  const all = allStats();
  const mistakes = Object.values(app.qstats).filter((s) => !s.lastCorrect && app.questions[s.id]).length;
  const weak = weaknesses(4);
  const subjects = Object.values(app.subjects).sort((a, b) => a.order - b.order);
  const exercises = Object.keys(app.exercises).length;
  return (
    <>
      <TopBar title="Üben & Wiederholen" />
      <div className="page stack-lg">
        <div className="grid two">
          <button className="mode-tile" style={{ ['--c' as any]: '#8b6cff' }} onClick={() => navigate('/cards/all')}>
            <div className="row between"><Brain size={26} color="#8b6cff" />{all.dueCards > 0 && <span className="count-badge">{all.dueCards}</span>}</div>
            <div className="t">Karteikarten wiederholen</div>
            <div className="d">{all.dueCards} fällig · {all.newCards} neu · {all.matureCards} gefestigt</div>
          </button>
          <button className="mode-tile" style={{ ['--c' as any]: '#ff5c7a' }} disabled={!mistakes} onClick={() => navigate('/quiz/all?mode=mistakes')}>
            <div className="row between"><AlertTriangle size={26} color="#ff5c7a" />{mistakes > 0 && <span className="count-badge">{mistakes}</span>}</div>
            <div className="t">Fehlerkiste</div>
            <div className="d">{mistakes ? `${mistakes} Fragen warten auf eine zweite Chance` : 'Leer – sehr gut!'}</div>
          </button>
          <button className="mode-tile" style={{ ['--c' as any]: '#2fd38c' }} onClick={() => navigate('/quiz/all')}>
            <Zap size={26} color="#2fd38c" />
            <div className="t">Quiz</div>
            <div className="d">{all.questions} Fragen · {all.mastered} sicher beherrscht</div>
          </button>
          <button className="mode-tile" style={{ ['--c' as any]: '#ffb547' }} onClick={() => navigate('/exam')}>
            <GraduationCap size={26} color="#ffb547" />
            <div className="t">Prüfungssimulation</div>
            <div className="d">Mit Zeitlimit, Punkten und Auswertung</div>
          </button>
          <button className="mode-tile" style={{ ['--c' as any]: '#ff8a3d' }} disabled={!exercises} onClick={() => navigate('/practice/all')}>
            <PencilRuler size={26} color="#ff8a3d" />
            <div className="t">Übungsaufgaben</div>
            <div className="d">{exercises} Aufgaben mit Rechenweg-Prüfung</div>
          </button>
          <button className="mode-tile" style={{ ['--c' as any]: '#4f8cff' }} onClick={() => navigate('/materials')}>
            <FolderOpen size={26} color="#4f8cff" />
            <div className="t">Mein Material</div>
            <div className="d">{Object.keys(app.materials).length} Dokumente, PDFs und Notizen</div>
          </button>
        </div>

        <div>
          <div className="section-head"><h2><Headphones size={18} style={{ verticalAlign: -3 }} /> Hörmodus für unterwegs</h2></div>
          <p className="small muted" style={{ marginBottom: 10 }}>Alle Lektionen eines Themas der Reihe nach anhören – ideal im Bus. Funktioniert offline mit lokalen Stimmen.</p>
          <div className="grid two">
            {subjects.map((s) => {
              const n = lessonOrder(s.id).filter((x) => x.blocks.length).length;
              return (
                <button key={s.id} className="card click" style={{ textAlign: 'left' }} disabled={!n} onClick={() => listenSubject(s.id)}>
                  <div className="row">
                    <IconTile icon={s.icon} color={s.color} size="sm" />
                    <div className="grow">
                      <div className="bold small">{s.name}</div>
                      <div className="tiny muted">{n} Lektionen</div>
                    </div>
                    <div className="playbtn" style={{ width: 38, height: 38 }}><Play size={16} fill="#fff" /></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {weak.length > 0 && (
          <div>
            <div className="section-head"><h2>Schwächen gezielt üben</h2></div>
            <div className="card flat" style={{ padding: 6 }}>
              <div className="list">
                {weak.map((w) => (
                  <div key={w.node.id} className="list-item" onClick={() => navigate(`/quiz/${w.node.id}`)}>
                    <IconTile icon="activity" color="#ff8a3d" size="sm" />
                    <div className="grow">
                      <div className="small bold">{w.node.title}</div>
                      <div className="tiny muted">{w.reason}</div>
                    </div>
                    <Zap size={16} className="muted" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div>
          <div className="section-head"><h2>Fortschritt nach Thema</h2></div>
          <div className="stack">
            {subjects.map((s) => {
              const st = subjectStats(s.id);
              return (
                <div key={s.id} className="row">
                  <span className="small bold" style={{ width: 130 }}>{s.name}</span>
                  <ProgressBar value={st.progress} className="grow" />
                  <span className="tiny muted" style={{ width: 40, textAlign: 'right' }}>{Math.round(st.progress * 100)} %</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
