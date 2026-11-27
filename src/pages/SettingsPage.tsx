import { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Compass,
  Link2,
  LucideIcon,
  MapPin,
} from 'lucide-react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import { Badge, PageHeader, Panel, PanelHeading, Toggle } from '../components/console/ui';
import { PROJECTS, TEAM } from '../data/operations';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  ROLE_OPTIONS,
  TIMEZONE_OPTIONS,
  loadSettings,
  saveSettings,
} from '../data/settings';

const FIELD_CLASS =
  'w-full rounded-sm border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]';

type StatusTone = 'neutral' | 'green' | 'amber' | 'red';

const NOTIFICATION_ROWS = [
  {
    key: 'weeklyDigest',
    title: 'Weekly discovery digest',
    description: 'A Monday summary of new programmes, saved events, and regional highlights.',
  },
  {
    key: 'taskReminders',
    title: 'Task reminders',
    description: 'Daily reminders for tasks assigned to you that are due within three days.',
  },
  {
    key: 'partnerUpdates',
    title: 'Partner updates',
    description: 'Alerts when a partner institution changes programme dates or capacity.',
  },
  {
    key: 'discoveryAlerts',
    title: 'Discovery anomalies',
    description: 'Warnings when a regional search returns unusually few verified results.',
  },
] as const;

export function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [saved, setSaved] = useState(false);
  const [apiStatus, setApiStatus] = useState<'checking' | 'ok' | 'down'>('checking');
  const [mapsConfigured, setMapsConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/health')
      .then((response) => {
        if (!cancelled) setApiStatus(response.ok ? 'ok' : 'down');
      })
      .catch(() => {
        if (!cancelled) setApiStatus('down');
      });

    fetch('/api/config')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled) setMapsConfigured(Boolean(data?.mapsApiKey));
      })
      .catch(() => {
        if (!cancelled) setMapsConfigured(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 4000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const roleOptions = useMemo(
    () => Array.from(new Set([...ROLE_OPTIONS, settings.role])),
    [settings.role]
  );

  const updateField = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
    setSaved(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    saveSettings(settings);
    setSaved(true);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    saveSettings(DEFAULT_SETTINGS);
    setSaved(true);
  };

  const integrations: Array<{
    name: string;
    icon: LucideIcon;
    description: string;
    status: string;
    tone: StatusTone;
  }> = [
    {
      name: 'Discovery API',
      icon: Compass,
      description: 'Gemini-powered regional event discovery at /api/events/discover.',
      status:
        apiStatus === 'checking' ? 'Checking…' : apiStatus === 'ok' ? 'Connected' : 'Unavailable',
      tone: apiStatus === 'checking' ? 'neutral' : apiStatus === 'ok' ? 'green' : 'red',
    },
    {
      name: 'Google Maps Platform',
      icon: MapPin,
      description: 'Powers the interactive spatial atlas on the Discover page.',
      status:
        mapsConfigured === null
          ? 'Checking…'
          : mapsConfigured
            ? 'Key configured'
            : 'Key missing',
      tone: mapsConfigured === null ? 'neutral' : mapsConfigured ? 'green' : 'amber',
    },
    {
      name: 'Calendar export',
      icon: CalendarPlus,
      description: 'Visitors can download saved programmes as an .ics calendar file.',
      status: 'Available',
      tone: 'green',
    },
    {
      name: 'Partner feeds',
      icon: Link2,
      description: 'Webhook delivery for partner calendars is disabled for this workspace.',
      status: 'Not configured',
      tone: 'neutral',
    },
  ];

  const activeProgrammes = PROJECTS.filter((project) => project.status === 'active').length;

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Manage your account preferences, notification choices, and integration status for the operations console."
      />

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Panel>
              <PanelHeading
                title="Account preferences"
                hint="Your display name appears on the dashboard; the timezone controls console timestamps."
              />
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="settings-name"
                    className="mb-1.5 block text-xs font-medium text-[#57534E]"
                  >
                    Display name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    required
                    value={settings.displayName}
                    onChange={(event) => updateField('displayName', event.target.value)}
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="settings-email"
                    className="mb-1.5 block text-xs font-medium text-[#57534E]"
                  >
                    Email address
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    required
                    value={settings.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="settings-role"
                    className="mb-1.5 block text-xs font-medium text-[#57534E]"
                  >
                    Role
                  </label>
                  <select
                    id="settings-role"
                    value={settings.role}
                    onChange={(event) => updateField('role', event.target.value)}
                    className={FIELD_CLASS}
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="settings-timezone"
                    className="mb-1.5 block text-xs font-medium text-[#57534E]"
                  >
                    Timezone
                  </label>
                  <select
                    id="settings-timezone"
                    value={settings.timezone}
                    onChange={(event) => updateField('timezone', event.target.value)}
                    className={FIELD_CLASS}
                  >
                    {TIMEZONE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </Panel>

            <Panel>
              <PanelHeading
                title="Notifications"
                hint="Choose which workspace updates reach your inbox."
              />
              <div className="divide-y divide-[#E7E2D8] px-5">
                {NOTIFICATION_ROWS.map((row) => (
                  <div
                    key={row.key}
                    className="flex items-start justify-between gap-4 py-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#1C1917]">{row.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#78716C]">
                        {row.description}
                      </p>
                    </div>
                    <Toggle
                      checked={settings[row.key]}
                      onChange={(checked) => updateField(row.key, checked)}
                      label={row.title}
                    />
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel>
              <PanelHeading
                title="Integrations"
                hint="Live status of connected services."
              />
              <div className="divide-y divide-[#E7E2D8] px-5">
                {integrations.map((integration) => {
                  const Icon = integration.icon;
                  return (
                    <div key={integration.name} className="flex items-start gap-3 py-4">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9A3412]" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium text-[#1C1917]">{integration.name}</p>
                          <Badge tone={integration.tone}>{integration.status}</Badge>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                          {integration.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Panel>

            <Panel>
              <PanelHeading title="Workspace" hint="Summary of the current environment." />
              <dl className="space-y-3 p-5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#78716C]">Workspace</dt>
                  <dd className="font-medium text-[#1C1917]">Civic Almanac</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#78716C]">Members</dt>
                  <dd className="font-mono tabular-nums text-[#1C1917]">{TEAM.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#78716C]">Active programmes</dt>
                  <dd className="font-mono tabular-nums text-[#1C1917]">{activeProgrammes}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#78716C]">Metric retention</dt>
                  <dd className="font-mono tabular-nums text-[#1C1917]">12 months</dd>
                </div>
              </dl>
            </Panel>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="cursor-pointer rounded-sm bg-[#9A3412] px-4 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#7C2D12]"
          >
            Save preferences
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="cursor-pointer rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE6]"
          >
            Reset to defaults
          </button>
          <span aria-live="polite" className="min-h-5">
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Preferences saved
              </span>
            )}
          </span>
        </div>
      </form>
    </ConsoleLayout>
  );
}
