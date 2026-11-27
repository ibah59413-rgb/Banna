import { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  Compass,
  FolderKanban,
  ListChecks,
  Users,
} from 'lucide-react';
import { Link } from '../router';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import { PageHeader, Panel, PanelHeading, ProgressBar, StatCard, Badge } from '../components/console/ui';
import { DonutChart, TrendChart } from '../components/console/Charts';
import {
  ACTIVITY_LOGS,
  DISCIPLINE_SESSIONS,
  MONTHLY_METRICS,
  PROJECTS,
  TASK_STATUS_LABELS,
  TEAM,
  TaskStatus,
  getProject,
  loadTasks,
} from '../data/operations';
import { loadSettings } from '../data/settings';
import { DISCIPLINE_LABELS } from '../utils/eventAssets';
import {
  formatLongDate,
  formatNumber,
  formatShortDate,
  formatTime,
  percentChange,
} from '../utils/format';
import { Discipline } from '../data/operations';

const DONUT_COLORS = ['#9A3412', '#1C1917', '#B45309', '#78716C', '#C2410C'];

const LEVEL_DOT: Record<string, string> = {
  info: 'bg-[#78716C]',
  success: 'bg-[#047857]',
  warning: 'bg-[#B45309]',
  error: 'bg-[#B91C1C]',
};

const PIPELINE_COLORS: Record<TaskStatus, string> = {
  todo: '#78716C',
  'in-progress': '#9A3412',
  review: '#B45309',
  done: '#047857',
};

export function DashboardPage() {
  const settings = useMemo(() => loadSettings(), []);
  const tasks = useMemo(() => loadTasks(), []);

  const activeProjects = PROJECTS.filter((project) => project.status === 'active');
  const openTasks = tasks.filter((task) => task.status !== 'done');
  const latest = MONTHLY_METRICS[MONTHLY_METRICS.length - 1];
  const previous = MONTHLY_METRICS[MONTHLY_METRICS.length - 2];
  const discoveryDelta = percentChange(latest.discoveries, previous.discoveries);

  const recentMonths = MONTHLY_METRICS.slice(-6);
  const programmeMix = useMemo(() => {
    const counts = new Map<Discipline, number>();
    activeProjects.forEach((project) => {
      counts.set(project.discipline, (counts.get(project.discipline) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([discipline, value], index) => ({
      label: DISCIPLINE_LABELS[discipline],
      value,
      color: DONUT_COLORS[index % DONUT_COLORS.length],
    }));
  }, [activeProjects]);

  const pipeline = (['todo', 'in-progress', 'review', 'done'] as TaskStatus[]).map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }));
  const pipelineTotal = Math.max(1, tasks.length);

  const upcoming = [...tasks]
    .filter((task) => task.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const firstName = settings.displayName.split(' ')[0] || 'there';
  const invitedCount = TEAM.filter((member) => member.status === 'invited').length;

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${firstName}`}
        description={`${formatLongDate(new Date(), settings.timezone)} · A live summary of discovery activity, programme delivery, and team workload.`}
        actions={
          <>
            <Link
              to="/reports"
              className="inline-flex items-center gap-2 rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              View reports
            </Link>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 rounded-sm bg-[#9A3412] px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#7C2D12]"
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              Open task board
            </Link>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active programmes"
          value={formatNumber(activeProjects.length)}
          hint={`${PROJECTS.length} in portfolio`}
          icon={FolderKanban}
        />
        <StatCard
          label="Open tasks"
          value={formatNumber(openTasks.length)}
          hint={`${tasks.length - openTasks.length} completed`}
          icon={ListChecks}
        />
        <StatCard
          label="Team members"
          value={formatNumber(TEAM.length)}
          hint={invitedCount > 0 ? `${invitedCount} invite pending` : 'All seats active'}
          icon={Users}
        />
        <StatCard
          label="Discoveries in November"
          value={formatNumber(latest.discoveries)}
          hint="vs. October"
          icon={Compass}
          delta={discoveryDelta}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Discovery volume"
            hint="Completed regional searches across all partner calendars"
            action={<Badge tone="terracotta">Last 6 months</Badge>}
          />
          <div className="p-5">
            <TrendChart
              labels={recentMonths.map((month) => month.month)}
              series={[
                {
                  label: 'Discoveries',
                  color: '#9A3412',
                  values: recentMonths.map((month) => month.discoveries),
                  fill: true,
                },
              ]}
              ariaLabel="Monthly discoveries from June through November 2026"
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Programme mix" hint="Active portfolio by discipline" />
          <div className="flex flex-col items-center gap-5 p-5">
            <DonutChart
              segments={programmeMix}
              centerValue={String(activeProjects.length)}
              centerLabel="PROGRAMMES"
              ariaLabel="Active programmes grouped by discipline"
            />
            <ul className="w-full space-y-2 text-xs">
              {programmeMix.map((segment) => (
                <li key={segment.label} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#44403C]">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: segment.color }}
                      aria-hidden="true"
                    />
                    {segment.label}
                  </span>
                  <span className="font-mono tabular-nums text-[#57534E]">{segment.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel>
          <PanelHeading
            title="Task pipeline"
            hint={`${openTasks.length} open across the team`}
            action={
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
              >
                Open
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="space-y-4 p-5">
            {pipeline.map((stage) => (
              <div key={stage.status} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#292524]">
                    {TASK_STATUS_LABELS[stage.status]}
                  </span>
                  <span className="font-mono tabular-nums text-[#78716C]">{stage.count}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E7E2D8]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(stage.count / pipelineTotal) * 100}%`,
                      backgroundColor: PIPELINE_COLORS[stage.status],
                    }}
                  />
                </div>
              </div>
            ))}
            <p className="pt-2 text-[11px] leading-relaxed text-[#78716C]">
              {DISCIPLINE_SESSIONS.length} disciplines tracked across {activeProjects.length} active
              programmes this season.
            </p>
          </div>
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Recent activity"
            hint="Latest events from the operations feed"
            action={
              <Link
                to="/logs"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
              >
                View all logs
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <ul className="divide-y divide-[#E7E2D8]">
            {ACTIVITY_LOGS.slice(0, 5).map((log) => (
              <li key={log.id} className="flex items-start gap-3 px-5 py-3.5">
                <span
                  className={`mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full ${LEVEL_DOT[log.level]}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#1C1917]">
                    <span className="font-medium">{log.actor}</span>{' '}
                    <span className="text-[#57534E]">{log.action.toLowerCase()}</span>{' '}
                    <span className="font-medium">{log.target}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#78716C]">{log.source}</p>
                </div>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#78716C]">
                  {formatTime(log.timestamp, settings.timezone)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="mt-6">
        <PanelHeading
          title="Upcoming deadlines"
          hint="Next commitments across active programmes"
          action={
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9A3412] hover:underline underline-offset-4"
            >
              Manage tasks
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          }
        />
        {upcoming.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-[#57534E]">
            No open deadlines — the board is clear.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                  <th className="px-5 py-3 font-medium">Task</th>
                  <th className="px-5 py-3 font-medium">Programme</th>
                  <th className="px-5 py-3 font-medium">Owner</th>
                  <th className="px-5 py-3 font-medium">Due</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map((task) => (
                  <tr key={task.id} className="border-t border-[#E7E2D8]">
                    <td className="px-5 py-3.5 text-[#1C1917]">{task.title}</td>
                    <td className="px-5 py-3.5 text-[#57534E]">
                      {getProject(task.projectId)?.name ?? '—'}
                    </td>
                    <td className="px-5 py-3.5 text-[#57534E]">{task.assignee}</td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#292524]">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="h-3.5 w-3.5 text-[#9A3412]" aria-hidden="true" />
                        {formatShortDate(task.dueDate)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        tone={
                          task.status === 'in-progress'
                            ? 'terracotta'
                            : task.status === 'review'
                              ? 'amber'
                              : 'neutral'
                        }
                      >
                        {TASK_STATUS_LABELS[task.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/projects', label: 'Browse projects', icon: FolderKanban },
          { to: '/reports', label: 'Performance reports', icon: BarChart3 },
          { to: '/users', label: 'Team directory', icon: Users },
          { to: '/settings', label: 'Account settings', icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center justify-between gap-3 rounded-sm border border-[#E7E2D8] bg-[#FFFFFF] px-5 py-4 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#9A3412] hover:bg-[#FFF7ED]"
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="h-4 w-4 text-[#9A3412]" aria-hidden="true" />
                {item.label}
              </span>
              <ArrowRight
                className="h-4 w-4 text-[#78716C] transition-transform group-hover:translate-x-0.5 group-hover:text-[#9A3412]"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>

      <p className="mt-6 flex items-center gap-2 text-[11px] text-[#78716C]">
        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        Sample workspace data · {formatNumber(MONTHLY_METRICS.length)} months of metrics retained
      </p>
    </ConsoleLayout>
  );
}
