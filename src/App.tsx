// App-Hülle: Navigation (unten auf dem Handy, Seitenleiste am Desktop), Routing, Offline-Hinweis, Player.
import { useEffect } from 'react';
import { BarChart3, Brain, Home, Library as LibraryIcon, Sparkles, WifiOff } from 'lucide-react';
import { useRoute } from './lib/router';
import { state, useStore } from './lib/store';
import { allStats } from './lib/progress';
import { useOnline, ConfirmHost, PromptHost } from './components/ui';
import { Effects } from './components/Effects';
import { IconTile } from './components/ui';
import { Dashboard } from './features/Dashboard';
import { SubjectPage, SubjectsPage } from './features/Subjects';
import { TopicPage } from './features/Topic';
import { LessonPage } from './features/Lesson';
import { LessonEditor } from './features/Editors';
import { QuizPage } from './features/Quiz';
import { FlashcardsPage } from './features/Flashcards';
import { ExamPage } from './features/Exam';
import { PracticePage } from './features/Practice';
import { ReviewPage } from './features/Review';
import { AssistantPage } from './features/Assistant';
import { ProfilePage } from './features/Profile';
import { SettingsPage } from './features/Settings';
import { LibraryPage, syncPacks } from './features/Library';
import { MaterialView, MaterialsPage } from './features/Materials';
import { Onboarding } from './features/Onboarding';
import { Player } from './features/Player';
import { PagesPage } from './features/Pages';
import { downloadPages } from './lib/pages';

const FOCUS_ROUTES = ['quiz', 'cards', 'exam-run', 'pages'];

function Page() {
  const r = useRoute();
  const [a, b] = r.parts;
  switch (a) {
    case undefined:
      return <Dashboard />;
    case 'subjects':
      return <SubjectsPage />;
    case 'subject':
      return <SubjectPage key={b} id={b} />;
    case 'topic':
      return <TopicPage key={b} id={b} />;
    case 'pages':
      return <PagesPage key={b} id={b} />;
    case 'learn':
      return <LessonPage key={b} id={b} />;
    case 'edit':
      return <LessonEditor key={b} id={b} />;
    case 'quiz':
      return <QuizPage key={b + r.query.toString()} scope={b ?? 'all'} />;
    case 'cards':
      return <FlashcardsPage key={b} scope={b ?? 'all'} />;
    case 'practice':
      return <PracticePage key={b} scope={b ?? 'all'} />;
    case 'exam':
      return <ExamPage key={r.query.toString()} />;
    case 'review':
      return <ReviewPage />;
    case 'assistant':
      return <AssistantPage key={r.query.toString()} />;
    case 'profile':
      return <ProfilePage />;
    case 'settings':
      return <SettingsPage key={r.query.get('s')} />;
    case 'library':
      return <LibraryPage />;
    case 'materials':
      return <MaterialsPage />;
    case 'material':
      return <MaterialView key={b} id={b} />;
    default:
      return <Dashboard />;
  }
}

const NAV: { to: string; match: (string | undefined)[]; label: string; icon: any }[] = [
  { to: '/', match: [undefined], label: 'Start', icon: Home },
  { to: '/subjects', match: ['subjects', 'subject', 'topic', 'learn', 'edit', 'pages'], label: 'Fächer', icon: LibraryIcon },
  { to: '/review', match: ['review', 'cards', 'quiz', 'exam', 'practice', 'materials', 'material'], label: 'Üben', icon: Brain },
  { to: '/assistant', match: ['assistant'], label: 'Claude', icon: Sparkles },
  { to: '/profile', match: ['profile', 'settings', 'library'], label: 'Fortschritt', icon: BarChart3 },
];

export function App() {
  const app = useStore();
  const route = useRoute();
  const online = useOnline();
  const focus = FOCUS_ROUTES.includes(route.parts[0] ?? '');

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', app.profile.settings.reduceMotion);
  }, [app.profile.settings.reduceMotion]);

  // Themen von Claude abgleichen: neue installieren, geänderte aktualisieren, weggefallene entfernen.
  // Alles liegt im Offline-Speicher der App, daher klappt das auch ohne Internet.
  useEffect(() => {
    if (app.ready) void syncPacks().then(downloadPages);
  }, [app.ready]);

  // Neue Seiten oben beginnen (Lektionen setzen ihre Leseposition selbst)
  useEffect(() => {
    if (route.parts[0] !== 'learn') window.scrollTo(0, 0);
  }, [route.path]);

  if (!app.ready) return null;
  if (!app.profile.onboarded) return (
    <>
      <Onboarding />
      <Effects />
    </>
  );

  const due = allStats().dueCards;
  const subjects = Object.values(state.subjects).sort((a, b) => a.order - b.order);
  return (
    <div className="app">
      {!focus && (
        <aside className="sidebar">
          <div className="brand">
            <img src="./icon-v2-192.png" alt="" width={34} height={34} style={{ borderRadius: 10, boxShadow: '0 4px 14px -4px rgba(56,150,248,0.7)' }} />
            Mindora
          </div>
          {NAV.map((n) => (
            <a key={n.to} href={`#${n.to}`} className={`navlink ${n.match.includes(route.parts[0]) ? 'active' : ''}`}>
              <n.icon size={20} /> {n.label}
              {n.to === '/review' && due > 0 && <span className="count-badge" style={{ marginLeft: 'auto' }}>{due}</span>}
            </a>
          ))}
          <div className="section-label">Fächer</div>
          {subjects.map((s) => (
            <a key={s.id} href={`#/subject/${s.id}`} className="subjectlink">
              <IconTile icon={s.icon} color={s.color} size="sm" /> {s.name}
            </a>
          ))}
          <div style={{ marginTop: 'auto', padding: '16px 12px 0' }} className="row">
            {!online && <span className="chip warning"><WifiOff size={13} /></span>}
          </div>
        </aside>
      )}
      <main className="main">
        {!online && (
          <div className="offline-bar" role="status">
            <WifiOff size={15} /> Offline – gespeicherte Inhalte, Quiz und Karten funktionieren weiter. Fortschritt wird lokal gespeichert.
          </div>
        )}
        <Page />
      </main>
      {!focus && (
        <nav className="bottomnav" aria-label="Hauptnavigation">
          {NAV.map((n) => (
            <a key={n.to} href={`#${n.to}`} className={n.match.includes(route.parts[0]) ? 'active' : ''}>
              <n.icon size={22} />
              {n.label}
              {n.to === '/review' && due > 0 && <span className="badge-dot" />}
            </a>
          ))}
        </nav>
      )}
      <Player focus={focus} />
      <Effects />
      <ConfirmHost />
      <PromptHost />
    </div>
  );
}
