import { ReactNode } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Compass,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  ScrollText,
  Settings,
  Users,
} from 'lucide-react';
import { Link, useRoutePath } from '../../router';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/users', label: 'Team', icon: Users },
  { to: '/logs', label: 'Logs', icon: ScrollText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function NavLinks({ current }: { current: string }) {
  return (
    <>
      {NAV_ITEMS.map((item) => {
        const isActive = current === item.to;
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-3 rounded-sm px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#1C1917] text-[#FBF9F5]'
                : 'text-[#44403C] hover:bg-[#EBE6DF] hover:text-[#1C1917]'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export function ConsoleLayout({ children }: { children: ReactNode }) {
  const current = useRoutePath();

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917] lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E7E2D8] bg-[#F3EFE6]/60 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-[#E7E2D8] px-6 py-6">
          <Link
            to="/"
            className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917] hover:text-[#9A3412]"
          >
            Civic Almanac
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#78716C]">
            Operations Console
          </p>
        </div>

        <nav aria-label="Operations console" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <NavLinks current={current} />
        </nav>

        <div className="space-y-3 border-t border-[#E7E2D8] px-6 py-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#9A3412] hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Discover
          </Link>
          <p className="text-[11px] leading-relaxed text-[#78716C]">
            Demonstration workspace data for the Civic Almanac editorial team.
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-[#FBF9F5]/95 backdrop-blur-sm lg:hidden">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <Link
              to="/dashboard"
              className="font-serif text-xl font-semibold tracking-tight text-[#1C1917]"
            >
              Civic Almanac
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Discover
            </Link>
          </div>
          <nav
            aria-label="Operations console"
            className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none]"
          >
            <NavLinks current={current} />
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>

        <footer className="border-t border-[#E7E2D8] px-4 py-5 text-[11px] text-[#78716C] sm:px-6 lg:px-8">
          Civic Almanac · Operations Console · Sample workspace data
        </footer>
      </div>
    </div>
  );
}
