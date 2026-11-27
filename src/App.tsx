import { useEffect } from 'react';
import { useRoutePath } from './router';
import { DiscoverPage } from './pages/DiscoverPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TasksPage } from './pages/TasksPage';
import { ReportsPage } from './pages/ReportsPage';
import { UsersPage } from './pages/UsersPage';
import { LogsPage } from './pages/LogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Civic Almanac — Local History & Culture Event Discovery',
  '/dashboard': 'Dashboard — Civic Almanac Operations',
  '/projects': 'Projects — Civic Almanac Operations',
  '/tasks': 'Task Manager — Civic Almanac Operations',
  '/reports': 'Activity Reports — Civic Almanac Operations',
  '/users': 'User Directory — Civic Almanac Operations',
  '/logs': 'System Logs — Civic Almanac Operations',
  '/settings': 'Settings — Civic Almanac Operations',
};

export default function App() {
  const path = useRoutePath();

  useEffect(() => {
    document.title = PAGE_TITLES[path] ?? 'Page not found — Civic Almanac';
    window.scrollTo({ top: 0 });
  }, [path]);

  switch (path) {
    case '/':
      return <DiscoverPage />;
    case '/dashboard':
      return <DashboardPage />;
    case '/projects':
      return <ProjectsPage />;
    case '/tasks':
      return <TasksPage />;
    case '/reports':
      return <ReportsPage />;
    case '/users':
      return <UsersPage />;
    case '/logs':
      return <LogsPage />;
    case '/settings':
      return <SettingsPage />;
    default:
      return <NotFoundPage />;
  }
}
