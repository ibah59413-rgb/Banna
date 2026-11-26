import { CulturalEvent, DisciplineCategory } from '../types/events';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_museum_atrium_1795075048177.jpg';

export const DISCIPLINE_IMAGES: Record<Exclude<DisciplineCategory, 'all'>, string> = {
  exhibition: '/src/assets/images/event_archival_exhibition_1795075048273.jpg',
  'walking-tour': '/src/assets/images/event_walking_tour_1795075047453.jpg',
  lecture: '/src/assets/images/event_cultural_lecture_1795075049047.jpg',
  'living-heritage': '/src/assets/images/event_living_heritage_1795075048932.jpg',
  'historic-site': '/src/assets/images/event_walking_tour_1795075047453.jpg',
};

export const DISCIPLINE_LABELS: Record<DisciplineCategory, string> = {
  all: 'All Disciplines',
  exhibition: 'Exhibitions',
  'walking-tour': 'Walking Tours',
  lecture: 'Lectures & Archives',
  'living-heritage': 'Living Heritage',
  'historic-site': 'Historic Sites',
};

export const DISCIPLINE_SINGULAR: Record<Exclude<DisciplineCategory, 'all'>, string> = {
  exhibition: 'Museum Exhibition',
  'walking-tour': 'Heritage Walking Tour',
  lecture: 'Archival Lecture',
  'living-heritage': 'Living Heritage',
  'historic-site': 'Historic Site',
};

export const QUICK_CITIES = [
  'Boston, MA',
  'Philadelphia, PA',
  'New Orleans, LA',
  'Santa Fe, NM',
  'Chicago, IL',
  'London, UK',
];

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function formatIcsDate(isoDate: string): string {
  const digits = isoDate.replace(/-/g, '');
  if (/^\d{8}$/.test(digits)) {
    return digits;
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function formatNextIcsDate(isoDate: string): string {
  const digits = isoDate.replace(/-/g, '');
  let base: Date;
  if (/^\d{8}$/.test(digits)) {
    const y = Number(digits.slice(0, 4));
    const m = Number(digits.slice(4, 6)) - 1;
    const d = Number(digits.slice(6, 8));
    base = new Date(Date.UTC(y, m, d));
  } else {
    const now = new Date();
    base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  base.setUTCDate(base.getUTCDate() + 1);
  const y = base.getUTCFullYear();
  const m = String(base.getUTCMonth() + 1).padStart(2, '0');
  const d = String(base.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function downloadEventsIcs(events: CulturalEvent[], filename = 'civic-almanac-programme.ics') {
  if (events.length === 0) return;

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Civic Almanac//Cultural Programme//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  for (const ev of events) {
    const startDate = formatIcsDate(ev.isoDate);
    const endDate = formatNextIcsDate(ev.isoDate);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeIcsText(ev.id)}@civicalmanac`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${startDate}`,
      `DTEND;VALUE=DATE:${endDate}`,
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `LOCATION:${escapeIcsText(`${ev.venue}, ${ev.neighborhood}`)}`,
      `DESCRIPTION:${escapeIcsText(`${ev.timeDisplay} | ${ev.admission}\n\n${ev.summary}${ev.officialUrl ? `\n\nOfficial Link: ${ev.officialUrl}` : ''}`)}`
    );
    if (ev.officialUrl) {
      lines.push(`URL:${ev.officialUrl}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
