export interface AppSettings {
  displayName: string;
  email: string;
  role: string;
  timezone: string;
  weeklyDigest: boolean;
  taskReminders: boolean;
  partnerUpdates: boolean;
  discoveryAlerts: boolean;
  calendarExport: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  displayName: 'Eleanor Whitfield',
  email: 'eleanor@civicalmanac.org',
  role: 'Curatorial Lead',
  timezone: 'America/New_York',
  weeklyDigest: true,
  taskReminders: true,
  partnerUpdates: true,
  discoveryAlerts: false,
  calendarExport: true,
};

export const SETTINGS_STORAGE_KEY = 'civic_almanac_settings_v1';

export const TIMEZONE_OPTIONS = [
  { value: 'America/New_York', label: 'Eastern Time (New York)' },
  { value: 'America/Chicago', label: 'Central Time (Chicago)' },
  { value: 'America/Denver', label: 'Mountain Time (Denver)' },
  { value: 'America/Los_Angeles', label: 'Pacific Time (Los Angeles)' },
  { value: 'Europe/London', label: 'Greenwich Mean Time (London)' },
];

export const ROLE_OPTIONS = [
  'Curatorial Lead',
  'Field Programmes Manager',
  'Editorial Director',
  'Regional Producer',
  'Partnerships Lead',
  'Archivist',
  'Platform Engineer',
];

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed } as AppSettings;
      }
    }
  } catch {
    // Ignore storage read errors and use defaults.
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: AppSettings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors.
  }
}
