import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './App.css';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TasksPage } from './pages/TasksPage';
import { StubPage, type StubMeta } from './pages/StubPage';
import { getDashboard } from './lib/api';
import { useHashRoute, type RouteId } from './lib/router';
import type { DashboardData } from './lib/types';
import { IconSettings, IconUsers } from './lib/icons';

// The three.js orb is decorative and below the fold of the skeleton's needs,
// so it loads lazily — the 700 kB+ chunk never blocks first paint.
const AmbientBackground = lazy(() =>
  import('./components/AmbientBackground').then((m) => ({ default: m.AmbientBackground })),
);

/**
 * Phases 2–4a: Dashboard, Projects, and Tasks routes are live. Team and
 * Settings still render honest "ships in Phase N" placeholders.
 */
const STUB_META: Record<Exclude<RouteId, 'dashboard' | 'projects' | 'tasks'>, StubMeta> = {
  team: {
    title: 'Team',
    sub: 'The people inside this workspace and the roles they hold.',
    phase: '4',
    coming: 'Member directory, role badges, and the invite flow.',
    icon: <IconUsers width={26} height={26} />,
  },
  settings: {
    title: 'Settings',
    sub: 'Workspace details, roles, and security controls.',
    phase: '4',
    coming: 'Workspace settings, role management, and tenant security notes.',
    icon: <IconSettings width={26} height={26} />,
  },
};

export default function App() {
  const route = useHashRoute();
  const [data, setData] = useState<DashboardData | null>(null);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  // Load shell data (workspace name + current user). Falls back to clearly
  // labeled demo data when the backend isn't reachable yet.
  useEffect(() => {
    let alive = true;
    getDashboard().then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, []);

  // "/" focuses search from anywhere — unless the user is already typing
  // (or composing text via an IME, where "/" may be a transient keystroke).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="shell">
      <Suspense fallback={null}>
        <AmbientBackground />
      </Suspense>
      <Sidebar current={route} userName={data?.currentUser.name ?? 'Team member'} />

      <div className="shell-main">
        <TopBar data={data} query={query} onQuery={setQuery} inputRef={searchRef} />

        <main className="shell-content" id="main">
          {/* key={route} remounts so each route gets its enter animation */}
          {route === 'dashboard' ? (
            <DashboardPage key="dashboard" data={data} query={query} />
          ) : route === 'projects' ? (
            <ProjectsPage key="projects" data={data} query={query} />
          ) : route === 'tasks' ? (
            <TasksPage key="tasks" data={data} query={query} />
          ) : (
            <StubPage key={route} meta={STUB_META[route]} />
          )}
        </main>
      </div>
    </div>
  );
}
