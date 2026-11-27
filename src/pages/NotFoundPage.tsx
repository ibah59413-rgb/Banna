import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { Link } from '../router';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import { Panel } from '../components/console/ui';

export function NotFoundPage() {
  return (
    <ConsoleLayout>
      <Panel className="mt-10">
        <div className="flex flex-col items-center gap-4 px-6 py-20 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#9A3412]">
            404 · Page not found
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#1C1917]">
            This page is not in the almanac
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
            The route you followed does not exist. Head back to discovery or open the operations
            dashboard.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-sm bg-[#9A3412] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#7C2D12]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Discover
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Open dashboard
            </Link>
          </div>
        </div>
      </Panel>
    </ConsoleLayout>
  );
}
