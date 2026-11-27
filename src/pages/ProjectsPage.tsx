import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, Eye, X } from 'lucide-react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import {
  Badge,
  EmptyState,
  FilterTabs,
  PageHeader,
  Panel,
  ProgressBar,
  SearchField,
} from '../components/console/ui';
import {
  PROJECTS,
  PROJECT_STATUS_LABELS,
  Project,
  ProjectStatus,
  TASK_STATUS_LABELS,
  loadTasks,
} from '../data/operations';
import { DISCIPLINE_LABELS, DISCIPLINE_SINGULAR } from '../utils/eventAssets';
import { formatCurrency, formatDate, formatNumber } from '../utils/format';

type StatusFilter = 'all' | ProjectStatus;

const STATUS_TONES: Record<ProjectStatus, 'blue' | 'green' | 'amber' | 'neutral'> = {
  planning: 'blue',
  active: 'green',
  review: 'amber',
  archived: 'neutral',
};

export function ProjectsPage() {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [disciplineFilter, setDisciplineFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tasks = useMemo(() => loadTasks(), []);
  const selected = PROJECTS.find((project) => project.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const statusOptions: Array<{ value: StatusFilter; label: string; count: number }> = [
    { value: 'all', label: 'All programmes', count: PROJECTS.length },
    ...(['planning', 'active', 'review', 'archived'] as ProjectStatus[]).map((status) => ({
      value: status,
      label: PROJECT_STATUS_LABELS[status],
      count: PROJECTS.filter((project) => project.status === status).length,
    })),
  ];

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return PROJECTS.filter((project) => {
      if (statusFilter !== 'all' && project.status !== statusFilter) return false;
      if (disciplineFilter !== 'all' && project.discipline !== disciplineFilter) return false;
      if (!needle) return true;
      return [project.name, project.city, project.partner, project.lead]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [query, statusFilter, disciplineFilter]);

  const relatedTasks = selected
    ? tasks.filter((task) => task.projectId === selected.id)
    : [];

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Every regional heritage programme in the portfolio, with delivery status, partner ownership, and progress at a glance."
        actions={<Badge tone="terracotta">{PROJECTS.length} programmes</Badge>}
      />

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          label="Filter programmes by status"
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="project-discipline">
            Filter by discipline
          </label>
          <select
            id="project-discipline"
            value={disciplineFilter}
            onChange={(event) => setDisciplineFilter(event.target.value)}
            className="rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
          >
            <option value="all">All disciplines</option>
            {Object.entries(DISCIPLINE_LABELS)
              .filter(([key]) => key !== 'all')
              .map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
          </select>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search programme, city, partner"
            label="Search programmes"
          />
        </div>
      </div>

      <Panel className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No programmes match those filters"
            description="Try a different status or discipline, or clear the search to see the full portfolio."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setDisciplineFilter('all');
                }}
                className="cursor-pointer rounded-sm bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FBF9F5] hover:bg-[#9A3412]"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <caption className="sr-only">Programme portfolio</caption>
              <thead>
                <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                  <th className="px-5 py-3 font-medium">Programme</th>
                  <th className="px-5 py-3 font-medium">Discipline</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Lead</th>
                  <th className="px-5 py-3 text-right font-medium">Events</th>
                  <th className="px-5 py-3 font-medium">Progress</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                  <th className="px-5 py-3 text-right font-medium">View</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((project) => (
                  <tr
                    key={project.id}
                    className="border-t border-[#E7E2D8] transition-colors hover:bg-[#FBF9F5]"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-serif text-base font-semibold text-[#1C1917]">
                        {project.name}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        {project.city} · {project.partner}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#57534E]">
                      {DISCIPLINE_SINGULAR[project.discipline]}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={STATUS_TONES[project.status]}>
                        {PROJECT_STATUS_LABELS[project.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-[#44403C]">{project.lead}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-[#292524]">
                      {project.events}
                    </td>
                    <td className="px-5 py-3.5">
                      <ProgressBar value={project.progress} />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#57534E]">
                      {formatDate(project.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedId(project.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="mt-4 text-[11px] text-[#78716C]">
        Showing {filtered.length} of {PROJECTS.length} programmes · {formatNumber(tasks.length)}{' '}
        linked tasks in the workspace
      </p>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Close programme details"
            onClick={() => setSelectedId(null)}
            className="absolute inset-0 cursor-default bg-[#1C1917]/30"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-detail-title"
            className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#E7E2D8] bg-[#FBF9F5] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#E7E2D8] bg-[#FBF9F5]/95 px-6 py-5 backdrop-blur-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#78716C]">
                  Programme dossier
                </p>
                <h2
                  id="project-detail-title"
                  className="mt-1 font-serif text-2xl font-semibold leading-snug text-[#1C1917]"
                >
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close programme details"
                className="cursor-pointer rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] p-1.5 text-[#57534E] transition-colors hover:bg-[#F3EFE6] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-6 px-6 py-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS_TONES[selected.status]}>
                  {PROJECT_STATUS_LABELS[selected.status]}
                </Badge>
                <Badge>{DISCIPLINE_SINGULAR[selected.discipline]}</Badge>
                <span className="text-xs text-[#78716C]">{selected.city}</span>
              </div>

              <p className="text-sm leading-relaxed text-[#44403C]">{selected.summary}</p>

              <div className="grid grid-cols-2 gap-4 border-y border-[#E7E2D8] py-4 text-sm">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#78716C]">Lead</p>
                  <p className="mt-0.5 text-[#1C1917]">{selected.lead}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#78716C]">Partner</p>
                  <p className="mt-0.5 text-[#1C1917]">{selected.partner}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#78716C]">Events</p>
                  <p className="mt-0.5 font-mono tabular-nums text-[#1C1917]">
                    {selected.events}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#78716C]">Budget</p>
                  <p className="mt-0.5 font-mono tabular-nums text-[#1C1917]">
                    {formatCurrency(selected.budget)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-widest text-[#78716C]">Delivery progress</span>
                  <span className="font-mono tabular-nums text-[#292524]">{selected.progress}%</span>
                </div>
                <ProgressBar value={selected.progress} />
              </div>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-widest text-[#78716C]">Milestones</h3>
                <ul className="space-y-2.5">
                  {selected.milestones.map((milestone) => (
                    <li key={milestone.label} className="flex items-start gap-2.5 text-sm">
                      {milestone.done ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#A8A29E]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="flex-1 text-[#292524]">
                        {milestone.label}
                        <span className="ml-2 font-mono text-[11px] text-[#78716C]">
                          {formatDate(milestone.date)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-widest text-[#78716C]">
                  Linked tasks ({relatedTasks.length})
                </h3>
                {relatedTasks.length === 0 ? (
                  <p className="text-sm text-[#78716C]">No tasks are linked to this programme yet.</p>
                ) : (
                  <ul className="divide-y divide-[#E7E2D8] rounded-sm border border-[#E7E2D8] bg-[#FFFFFF]">
                    {relatedTasks.map((task) => (
                      <li key={task.id} className="px-4 py-3">
                        <p className="text-sm text-[#1C1917]">{task.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#78716C]">
                          {task.assignee} · {TASK_STATUS_LABELS[task.status]}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-auto border-t border-[#E7E2D8] px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-full cursor-pointer rounded-sm bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#9A3412]"
              >
                Close dossier
              </button>
            </div>
          </aside>
        </div>
      )}
    </ConsoleLayout>
  );
}
