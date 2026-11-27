import { useMemo, useState } from 'react';
import { Bookmark, CalendarDays, Compass, Users } from 'lucide-react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import {
  Badge,
  DemoFootnote,
  PageHeader,
  Panel,
  PanelHeading,
  StatCard,
} from '../components/console/ui';
import { BarChart, DonutChart, TrendChart } from '../components/console/Charts';
import {
  ACQUISITION_CHANNELS,
  DISCIPLINE_SESSIONS,
  MONTHLY_METRICS,
  MonthlyMetric,
} from '../data/operations';
import { formatNumber, percentChange } from '../utils/format';

type Range = 6 | 12;

const TOTAL_KEYS: Array<keyof Pick<MonthlyMetric, 'discoveries' | 'programmes' | 'saves' | 'attendees'>> = [
  'discoveries',
  'programmes',
  'saves',
  'attendees',
];

function sumMetric(rows: MonthlyMetric[], key: (typeof TOTAL_KEYS)[number]): number {
  return rows.reduce((sum, row) => sum + row[key], 0);
}

export function ReportsPage() {
  const [range, setRange] = useState<Range>(6);

  const data = useMemo(() => MONTHLY_METRICS.slice(-range), [range]);
  const previousData = useMemo(
    () =>
      MONTHLY_METRICS.slice(
        Math.max(0, MONTHLY_METRICS.length - range * 2),
        MONTHLY_METRICS.length - range
      ),
    [range]
  );

  const totals = TOTAL_KEYS.reduce(
    (accumulator, key) => {
      accumulator[key] = sumMetric(data, key);
      return accumulator;
    },
    {} as Record<(typeof TOTAL_KEYS)[number], number>
  );

  const deltaFor = (key: (typeof TOTAL_KEYS)[number]) => {
    if (previousData.length === 0) return undefined;
    return percentChange(totals[key], sumMetric(previousData, key));
  };

  const monthlyRows = useMemo(
    () =>
      [...data].reverse().map((metric) => {
        const index = MONTHLY_METRICS.findIndex((row) => row.month === metric.month);
        const prior = index > 0 ? MONTHLY_METRICS[index - 1] : null;
        return {
          ...metric,
          change: prior ? percentChange(metric.discoveries, prior.discoveries) : null,
        };
      }),
    [data]
  );

  const comparisonLabel = previousData.length
    ? `vs previous ${range} months`
    : 'no prior period';

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Insights"
        title="Activity reports"
        description="Performance trends for regional discovery, programme delivery, and visitor engagement over time."
        actions={
          <>
            <Badge>Updated Nov 27, 2026</Badge>
            <div className="inline-flex rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] p-0.5">
              {([6, 12] as Range[]).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={range === value}
                  onClick={() => setRange(value)}
                  className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                    range === value
                      ? 'bg-[#1C1917] text-[#FBF9F5]'
                      : 'text-[#57534E] hover:bg-[#F3EFE6] hover:text-[#1C1917]'
                  }`}
                >
                  Last {value} months
                </button>
              ))}
            </div>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Discoveries"
          value={formatNumber(totals.discoveries)}
          hint={comparisonLabel}
          icon={Compass}
          delta={deltaFor('discoveries')}
        />
        <StatCard
          label="Programme sessions"
          value={formatNumber(totals.programmes)}
          hint={comparisonLabel}
          icon={CalendarDays}
          delta={deltaFor('programmes')}
        />
        <StatCard
          label="Programme saves"
          value={formatNumber(totals.saves)}
          hint={comparisonLabel}
          icon={Bookmark}
          delta={deltaFor('saves')}
        />
        <StatCard
          label="Estimated attendance"
          value={formatNumber(totals.attendees)}
          hint={comparisonLabel}
          icon={Users}
          delta={deltaFor('attendees')}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHeading
            title="Discovery volume"
            hint="Completed regional searches per month"
            action={<Badge tone="terracotta">{range}-month window</Badge>}
          />
          <div className="p-5">
            <TrendChart
              labels={data.map((row) => row.month)}
              series={[
                {
                  label: 'Discoveries',
                  color: '#9A3412',
                  values: data.map((row) => row.discoveries),
                  fill: true,
                },
              ]}
              ariaLabel={`Monthly discoveries over the last ${range} months`}
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Acquisition channels" hint="Share of new visitors" />
          <div className="flex flex-col items-center gap-5 p-5">
            <DonutChart
              segments={ACQUISITION_CHANNELS}
              centerValue="100%"
              centerLabel="VISITS"
              ariaLabel="Visitor acquisition channels by share"
            />
            <ul className="w-full space-y-2 text-xs">
              {ACQUISITION_CHANNELS.map((channel) => (
                <li key={channel.label} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#44403C]">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: channel.color }}
                      aria-hidden="true"
                    />
                    {channel.label}
                  </span>
                  <span className="font-mono tabular-nums text-[#57534E]">{channel.value}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeading
            title="Sessions by discipline"
            hint="Programme sessions delivered over the last 12 months"
          />
          <div className="p-5">
            <BarChart
              data={DISCIPLINE_SESSIONS}
              ariaLabel="Programme sessions grouped by cultural discipline"
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Programme saves" hint="Events saved to visitor programmes" />
          <div className="p-5">
            <TrendChart
              labels={data.map((row) => row.month)}
              series={[
                {
                  label: 'Saves',
                  color: '#1C1917',
                  values: data.map((row) => row.saves),
                  fill: true,
                },
              ]}
              height={250}
              ariaLabel={`Monthly programme saves over the last ${range} months`}
            />
          </div>
        </Panel>
      </div>

      <Panel className="mt-6">
        <PanelHeading
          title="Monthly breakdown"
          hint={`Detailed totals for the last ${range} months`}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Monthly performance breakdown</caption>
            <thead>
              <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                <th className="px-5 py-3 font-medium">Month</th>
                <th className="px-5 py-3 text-right font-medium">Discoveries</th>
                <th className="px-5 py-3 text-right font-medium">Sessions</th>
                <th className="px-5 py-3 text-right font-medium">Saves</th>
                <th className="px-5 py-3 text-right font-medium">Attendance</th>
                <th className="px-5 py-3 text-right font-medium">Change</th>
              </tr>
            </thead>
            <tbody>
              {monthlyRows.map((row) => (
                <tr key={row.label} className="border-t border-[#E7E2D8]">
                  <td className="px-5 py-3 font-medium text-[#1C1917]">{row.label}</td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#292524]">
                    {formatNumber(row.discoveries)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#57534E]">
                    {formatNumber(row.programmes)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#57534E]">
                    {formatNumber(row.saves)}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums text-[#57534E]">
                    {formatNumber(row.attendees)}
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-mono text-xs tabular-nums ${
                      row.change === null
                        ? 'text-[#78716C]'
                        : row.change >= 0
                          ? 'text-[#047857]'
                          : 'text-[#B91C1C]'
                    }`}
                  >
                    {row.change === null
                      ? '—'
                      : `${row.change >= 0 ? '+' : ''}${row.change.toFixed(1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mt-4">
        <DemoFootnote>
          Metrics shown are sample workspace data for demonstration. Discovery figures aggregate
          completed regional searches; attendance is estimated from partner programme capacity.
        </DemoFootnote>
      </div>
    </ConsoleLayout>
  );
}
