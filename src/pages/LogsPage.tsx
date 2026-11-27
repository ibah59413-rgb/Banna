import { useMemo, useState } from 'react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import {
  Badge,
  DemoFootnote,
  EmptyState,
  FilterTabs,
  PageHeader,
  Panel,
  SearchField,
} from '../components/console/ui';
import { ACTIVITY_LOGS, LogLevel } from '../data/operations';
import { loadSettings } from '../data/settings';
import { formatDateTime } from '../utils/format';

type LevelFilter = 'all' | LogLevel;

const LEVEL_TONES: Record<LogLevel, 'neutral' | 'green' | 'amber' | 'red'> = {
  info: 'neutral',
  success: 'green',
  warning: 'amber',
  error: 'red',
};

const LEVEL_LABELS: Record<LogLevel, string> = {
  info: 'Info',
  success: 'Success',
  warning: 'Warning',
  error: 'Error',
};

export function LogsPage() {
  const settings = useMemo(() => loadSettings(), []);
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');

  const counts = useMemo(() => {
    const result: Record<LevelFilter, number> = {
      all: ACTIVITY_LOGS.length,
      info: 0,
      success: 0,
      warning: 0,
      error: 0,
    };
    ACTIVITY_LOGS.forEach((log) => {
      result[log.level] += 1;
    });
    return result;
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ACTIVITY_LOGS.filter((log) => {
      if (levelFilter !== 'all' && log.level !== levelFilter) return false;
      if (!needle) return true;
      return [log.actor, log.action, log.target, log.source, log.detail ?? '']
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [query, levelFilter]);

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Monitoring"
        title="System logs"
        description="Recent activity across discovery, editorial, uploads, and partner integrations — newest events first."
        actions={<Badge tone="terracotta">{counts.error} errors</Badge>}
      />

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          label="Filter logs by level"
          value={levelFilter}
          onChange={setLevelFilter}
          options={[
            { value: 'all', label: 'All events', count: counts.all },
            { value: 'info', label: 'Info', count: counts.info },
            { value: 'success', label: 'Success', count: counts.success },
            { value: 'warning', label: 'Warning', count: counts.warning },
            { value: 'error', label: 'Error', count: counts.error },
          ]}
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search actor, action, source"
          label="Search activity logs"
        />
      </div>

      <Panel className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No log entries match this view"
            description="Clear the level filter or search for a different actor, action, or source."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setLevelFilter('all');
                }}
                className="cursor-pointer rounded-sm bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FBF9F5] hover:bg-[#9A3412]"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <caption className="sr-only">Recent application activity</caption>
              <thead>
                <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-5 py-3 font-medium">Level</th>
                  <th className="px-5 py-3 font-medium">Actor</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id} className="border-t border-[#E7E2D8] align-top">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs tabular-nums text-[#57534E]">
                      {formatDateTime(log.timestamp, settings.timezone)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={LEVEL_TONES[log.level]}>{LEVEL_LABELS[log.level]}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#44403C]">{log.actor}</td>
                    <td className="max-w-md px-5 py-3.5">
                      <p className="text-[#1C1917]">
                        {log.action} <span className="font-medium">· {log.target}</span>
                      </p>
                      {log.detail && (
                        <p className="mt-1 text-xs leading-relaxed text-[#78716C]">{log.detail}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-sm bg-[#F3EFE6] px-2 py-1 font-mono text-[11px] text-[#57534E]">
                        {log.source}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="mt-4">
        <DemoFootnote>
          Showing {filtered.length} of {ACTIVITY_LOGS.length} events. Times are displayed in{' '}
          {settings.timezone.replace('_', ' ')}. This feed reflects sample workspace activity for
          monitoring review.
        </DemoFootnote>
      </div>
    </ConsoleLayout>
  );
}
