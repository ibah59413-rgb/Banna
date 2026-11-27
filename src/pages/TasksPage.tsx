import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import {
  Badge,
  DemoFootnote,
  EmptyState,
  FilterTabs,
  PageHeader,
  Panel,
  PanelHeading,
  SearchField,
} from '../components/console/ui';
import {
  PROJECTS,
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
  TEAM,
  Task,
  TaskPriority,
  TaskStatus,
  getProject,
  loadTasks,
  saveTasks,
} from '../data/operations';
import { formatDate, formatShortDate, isOverdue } from '../utils/format';

type StatusFilter = 'all' | TaskStatus;

const FIELD_CLASS =
  'w-full rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]';

const PRIORITY_TONES: Record<TaskPriority, 'red' | 'amber' | 'neutral'> = {
  high: 'red',
  medium: 'amber',
  low: 'neutral',
};

function defaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  return date.toISOString().slice(0, 10);
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    projectId: PROJECTS[0].id,
    assignee: TEAM[0].name,
    priority: 'medium' as TaskPriority,
    dueDate: defaultDueDate(),
  });

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: tasks.length,
      todo: 0,
      'in-progress': 0,
      review: 0,
      done: 0,
    };
    tasks.forEach((task) => {
      counts[task.status] += 1;
    });
    return counts;
  }, [tasks]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (assigneeFilter !== 'all' && task.assignee !== assigneeFilter) return false;
      if (!needle) return true;
      const project = getProject(task.projectId)?.name ?? '';
      return [task.title, project, task.assignee].join(' ').toLowerCase().includes(needle);
    });
  }, [tasks, query, statusFilter, assigneeFilter]);

  const handleAddTask = (event: React.FormEvent) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError('Add a short title before creating the task.');
      setNotice(null);
      return;
    }

    const task: Task = {
      id: `t-${Date.now()}`,
      title,
      projectId: form.projectId,
      assignee: form.assignee,
      priority: form.priority,
      status: 'todo',
      dueDate: form.dueDate || defaultDueDate(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setTasks((previous) => [task, ...previous]);
    setForm((previous) => ({ ...previous, title: '' }));
    setError(null);
    setNotice(`“${title}” added to the board.`);
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    setTasks((previous) =>
      previous.map((task) => (task.id === taskId ? { ...task, status } : task))
    );
    setNotice(`Task moved to ${TASK_STATUS_LABELS[status].toLowerCase()}.`);
    setError(null);
  };

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Delivery"
        title="Task manager"
        description="Track programme delivery work across the team. Add a task, reassign ownership, and move work through the pipeline."
        actions={<Badge tone="terracotta">{statusCounts.all} tasks</Badge>}
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(['todo', 'in-progress', 'review', 'done'] as TaskStatus[]).map((status) => (
          <div key={status} className="rounded-sm border border-[#E7E2D8] bg-[#FFFFFF] px-4 py-3">
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">
              {TASK_STATUS_LABELS[status]}
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#1C1917]">
              {statusCounts[status]}
            </p>
          </div>
        ))}
      </div>

      <Panel className="mt-6">
        <PanelHeading
          title="New task"
          hint="Tasks are added to the top of the board with a To do status."
        />
        <form onSubmit={handleAddTask} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="task-title"
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Task title
              </label>
              <input
                id="task-title"
                type="text"
                value={form.title}
                onChange={(event) => {
                  setForm((previous) => ({ ...previous, title: event.target.value }));
                  setError(null);
                  setNotice(null);
                }}
                placeholder="e.g. Confirm gallery lighting schedule"
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="task-project"
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Programme
              </label>
              <select
                id="task-project"
                value={form.projectId}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, projectId: event.target.value }))
                }
                className={FIELD_CLASS}
              >
                {PROJECTS.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-assignee"
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Assignee
              </label>
              <select
                id="task-assignee"
                value={form.assignee}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, assignee: event.target.value }))
                }
                className={FIELD_CLASS}
              >
                {TEAM.map((member) => (
                  <option key={member.id} value={member.name}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    priority: event.target.value as TaskPriority,
                  }))
                }
                className={FIELD_CLASS}
              >
                {(['low', 'medium', 'high'] as TaskPriority[]).map((priority) => (
                  <option key={priority} value={priority}>
                    {TASK_PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-due"
                className="mb-1.5 block text-xs font-medium text-[#57534E]"
              >
                Due date
              </label>
              <input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, dueDate: event.target.value }))
                }
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#9A3412] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#7C2D12]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add task
              </button>
            </div>
          </div>

          <div className="min-h-4">
            {error && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {error}
              </p>
            )}
            {!error && notice && (
              <p role="status" aria-live="polite" className="text-xs font-medium text-[#047857]">
                {notice}
              </p>
            )}
          </div>
        </form>
      </Panel>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          label="Filter tasks by status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'all', label: 'All tasks', count: statusCounts.all },
            { value: 'todo', label: 'To do', count: statusCounts.todo },
            { value: 'in-progress', label: 'In progress', count: statusCounts['in-progress'] },
            { value: 'review', label: 'In review', count: statusCounts.review },
            { value: 'done', label: 'Done', count: statusCounts.done },
          ]}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="task-assignee-filter">
            Filter by assignee
          </label>
          <select
            id="task-assignee-filter"
            value={assigneeFilter}
            onChange={(event) => setAssigneeFilter(event.target.value)}
            className="rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
          >
            <option value="all">All assignees</option>
            {TEAM.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
              </option>
            ))}
          </select>
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search tasks"
            label="Search tasks"
          />
        </div>
      </div>

      <Panel className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No tasks match this view"
            description="Adjust the status, assignee, or search filters to find the work you are looking for."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setAssigneeFilter('all');
                }}
                className="cursor-pointer rounded-sm bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FBF9F5] hover:bg-[#9A3412]"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <caption className="sr-only">Programme task board</caption>
              <thead>
                <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                  <th className="px-5 py-3 font-medium">Task</th>
                  <th className="px-5 py-3 font-medium">Programme</th>
                  <th className="px-5 py-3 font-medium">Assignee</th>
                  <th className="px-5 py-3 font-medium">Priority</th>
                  <th className="px-5 py-3 font-medium">Due</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((task) => {
                  const overdue = task.status !== 'done' && isOverdue(task.dueDate);
                  return (
                    <tr
                      key={task.id}
                      className="border-t border-[#E7E2D8] transition-colors hover:bg-[#FBF9F5]"
                    >
                      <td className="px-5 py-3.5">
                        <p
                          className={`font-medium ${
                            task.status === 'done'
                              ? 'text-[#78716C] line-through'
                              : 'text-[#1C1917]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#78716C]">
                          Added {formatDate(task.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-[#57534E]">
                        {getProject(task.projectId)?.name ?? '—'}
                      </td>
                      <td className="px-5 py-3.5 text-[#44403C]">{task.assignee}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={PRIORITY_TONES[task.priority]}>
                          {TASK_PRIORITY_LABELS[task.priority]}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            overdue ? 'font-medium text-[#B91C1C]' : 'text-[#57534E]'
                          }`}
                        >
                          {formatShortDate(task.dueDate)}
                          {overdue && <span className="ml-1.5">overdue</span>}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={task.status}
                          onChange={(event) =>
                            handleStatusChange(task.id, event.target.value as TaskStatus)
                          }
                          aria-label={`Update status for ${task.title}`}
                          className="cursor-pointer rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-2 py-1.5 text-xs text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
                        >
                          {(['todo', 'in-progress', 'review', 'done'] as TaskStatus[]).map(
                            (status) => (
                              <option key={status} value={status}>
                                {TASK_STATUS_LABELS[status]}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="mt-4">
        <DemoFootnote>
          Showing {filtered.length} of {tasks.length} tasks. Task changes are saved to this
          browser's workspace storage and stay available across console pages.
        </DemoFootnote>
      </div>
    </ConsoleLayout>
  );
}
