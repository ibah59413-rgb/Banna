import { DisciplineCategory } from '../types/events';

export type Discipline = Exclude<DisciplineCategory, 'all'>;

export type ProjectStatus = 'planning' | 'active' | 'review' | 'archived';

export interface ProjectMilestone {
  label: string;
  date: string;
  done: boolean;
}

export interface Project {
  id: string;
  name: string;
  city: string;
  discipline: Discipline;
  status: ProjectStatus;
  lead: string;
  partner: string;
  events: number;
  progress: number;
  budget: number;
  updatedAt: string;
  summary: string;
  milestones: ProjectMilestone[];
}

export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  projectId: string;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
}

export type MemberStatus = 'active' | 'invited' | 'away';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team: string;
  email: string;
  status: MemberStatus;
  lastActive: string;
}

export type LogLevel = 'info' | 'success' | 'warning' | 'error';

export interface ActivityLog {
  id: string;
  timestamp: string;
  level: LogLevel;
  actor: string;
  action: string;
  target: string;
  source: string;
  detail?: string;
}

export interface MonthlyMetric {
  month: string;
  label: string;
  discoveries: number;
  programmes: number;
  saves: number;
  attendees: number;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  active: 'Active',
  review: 'In review',
  archived: 'Archived',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  review: 'In review',
  done: 'Done',
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const PROJECTS: Project[] = [
  {
    id: 'p-1',
    name: 'Boston Maritime Heritage Season',
    city: 'Boston, MA',
    discipline: 'exhibition',
    status: 'active',
    lead: 'Eleanor Whitfield',
    partner: 'Boston Maritime Museum',
    events: 14,
    progress: 72,
    budget: 48000,
    updatedAt: '2026-11-24',
    summary:
      'A winter season of maritime exhibitions, harbor walks, and archival talks tracing three centuries of dockyard life.',
    milestones: [
      { label: 'Partner agreement signed', date: '2026-09-12', done: true },
      { label: 'Catalogue copy delivered', date: '2026-10-28', done: true },
      { label: 'Press preview', date: '2026-12-04', done: false },
      { label: 'Public opening', date: '2026-12-12', done: false },
    ],
  },
  {
    id: 'p-2',
    name: 'Beacon Hill Preservation Walks',
    city: 'Boston, MA',
    discipline: 'walking-tour',
    status: 'active',
    lead: 'Marcus Bell',
    partner: 'Beacon Hill Civic Association',
    events: 9,
    progress: 58,
    budget: 18500,
    updatedAt: '2026-11-22',
    summary:
      'Guided architectural walks through Beacon Hill focused on Federal-era brickwork, gas lamps, and preservation battles.',
    milestones: [
      { label: 'Route survey complete', date: '2026-10-02', done: true },
      { label: 'Guide training', date: '2026-11-08', done: true },
      { label: 'Accessibility notes published', date: '2026-11-29', done: false },
    ],
  },
  {
    id: 'p-3',
    name: 'Archive of Print & Protest',
    city: 'Philadelphia, PA',
    discipline: 'exhibition',
    status: 'review',
    lead: 'Priya Raman',
    partner: 'Free Library of Philadelphia',
    events: 6,
    progress: 88,
    budget: 26000,
    updatedAt: '2026-11-25',
    summary:
      'A print-room exhibition of civic pamphlets, broadsides, and protest ephemera from the city’s radical print shops.',
    milestones: [
      { label: 'Object list approved', date: '2026-09-30', done: true },
      { label: 'Catalogue proof', date: '2026-11-14', done: true },
      { label: 'Install week', date: '2026-12-07', done: false },
    ],
  },
  {
    id: 'p-4',
    name: 'French Quarter Living Heritage',
    city: 'New Orleans, LA',
    discipline: 'living-heritage',
    status: 'active',
    lead: 'Adrienne Laveau',
    partner: 'Historic New Orleans Collection',
    events: 11,
    progress: 64,
    budget: 32500,
    updatedAt: '2026-11-21',
    summary:
      'Demonstrations and workshops in ironwork, Creole carpentry, and traditional foodways across French Quarter courtyards.',
    milestones: [
      { label: 'Artisan roster confirmed', date: '2026-10-18', done: true },
      { label: 'Courtyard permits', date: '2026-11-20', done: true },
      { label: 'Demonstrator orientation', date: '2026-12-01', done: false },
    ],
  },
  {
    id: 'p-5',
    name: 'Santa Fe Adobe Archive Lectures',
    city: 'Santa Fe, NM',
    discipline: 'lecture',
    status: 'planning',
    lead: 'Tomás Rivera',
    partner: 'New Mexico History Museum',
    events: 4,
    progress: 22,
    budget: 12000,
    updatedAt: '2026-11-19',
    summary:
      'An evening lecture series on adobe construction, acequia governance, and the archival record of northern New Mexico.',
    milestones: [
      { label: 'Speaker shortlist', date: '2026-11-15', done: true },
      { label: 'Venue hold confirmed', date: '2026-12-10', done: false },
    ],
  },
  {
    id: 'p-6',
    name: 'Pullman District Historic Sites',
    city: 'Chicago, IL',
    discipline: 'historic-site',
    status: 'active',
    lead: 'Grace Okafor',
    partner: 'Pullman National Historical Park',
    events: 7,
    progress: 45,
    budget: 21000,
    updatedAt: '2026-11-18',
    summary:
      'Ranger-led open days and restoration tours inside the Pullman factory complex and surrounding worker rows.',
    milestones: [
      { label: 'Park partnership renewed', date: '2026-09-22', done: true },
      { label: 'Tour script review', date: '2026-11-26', done: false },
      { label: 'Winter open day', date: '2026-12-13', done: false },
    ],
  },
  {
    id: 'p-7',
    name: 'South End Studio Crafts',
    city: 'Boston, MA',
    discipline: 'living-heritage',
    status: 'planning',
    lead: 'Jonah Feldman',
    partner: 'Society of Arts and Crafts',
    events: 3,
    progress: 15,
    budget: 9500,
    updatedAt: '2026-11-17',
    summary:
      'Open-studio afternoons with bookbinders, letterpress printers, and furniture restorers in the South End.',
    milestones: [
      { label: 'Studio visits scoped', date: '2026-11-12', done: true },
      { label: 'Partner agreement', date: '2026-12-15', done: false },
    ],
  },
  {
    id: 'p-8',
    name: 'Bloomsbury Architectural Lectures',
    city: 'London, UK',
    discipline: 'lecture',
    status: 'review',
    lead: 'Imogen Hart',
    partner: 'Sir John Soane’s Museum',
    events: 5,
    progress: 80,
    budget: 17000,
    updatedAt: '2026-11-26',
    summary:
      'A lecture series on the domestic interiors and museum houses of Bloomsbury, hosted in the Soane drawing rooms.',
    milestones: [
      { label: 'Transcripts received', date: '2026-11-21', done: true },
      { label: 'Accessibility review', date: '2026-11-27', done: false },
      { label: 'Season launch', date: '2026-12-03', done: false },
    ],
  },
  {
    id: 'p-9',
    name: 'Riverside Archaeological Open Days',
    city: 'Philadelphia, PA',
    discipline: 'historic-site',
    status: 'archived',
    lead: 'Dana Whitmore',
    partner: 'Penn Museum',
    events: 8,
    progress: 100,
    budget: 15000,
    updatedAt: '2026-10-30',
    summary:
      'Completed autumn open days at the riverfront excavation, with finds handling tables and site tours.',
    milestones: [
      { label: 'Site tours delivered', date: '2026-10-11', done: true },
      { label: 'Finds archive deposited', date: '2026-10-29', done: true },
    ],
  },
  {
    id: 'p-10',
    name: 'Chinatown Heritage Oral Histories',
    city: 'Chicago, IL',
    discipline: 'exhibition',
    status: 'active',
    lead: 'Mei Lin Chen',
    partner: 'Chinese American Museum of Chicago',
    events: 6,
    progress: 51,
    budget: 22000,
    updatedAt: '2026-11-23',
    summary:
      'Listening stations and photographic panels built from recorded family histories of the Chinatown blocks.',
    milestones: [
      { label: 'Interviews recorded', date: '2026-10-25', done: true },
      { label: 'Consent forms reviewed', date: '2026-11-29', done: false },
      { label: 'Audio edit lock', date: '2026-12-18', done: false },
    ],
  },
  {
    id: 'p-11',
    name: 'Garden District Walking Season',
    city: 'New Orleans, LA',
    discipline: 'walking-tour',
    status: 'review',
    lead: 'Adrienne Laveau',
    partner: 'Preservation Resource Center',
    events: 10,
    progress: 91,
    budget: 19500,
    updatedAt: '2026-11-26',
    summary:
      'A ten-week walking season through Garden District gardens, cemeteries, and 19th-century villa architecture.',
    milestones: [
      { label: 'Guide roster finalized', date: '2026-11-26', done: false },
      { label: 'Route permits', date: '2026-11-05', done: true },
      { label: 'Season opening', date: '2026-12-06', done: false },
    ],
  },
  {
    id: 'p-12',
    name: 'Fenway Fens Ecology Walks',
    city: 'Boston, MA',
    discipline: 'walking-tour',
    status: 'planning',
    lead: 'Marcus Bell',
    partner: 'Emerald Necklace Conservancy',
    events: 2,
    progress: 8,
    budget: 7000,
    updatedAt: '2026-11-15',
    summary:
      'Naturalist-led walks through the Fens tracing the wetland’s Victorian design and contemporary restoration.',
    milestones: [
      { label: 'Scope agreed with conservancy', date: '2026-11-10', done: true },
      { label: 'Permit application', date: '2026-12-20', done: false },
    ],
  },
];

export const SEED_TASKS: Task[] = [
  {
    id: 't-1001',
    title: 'Confirm venue capacity for maritime opening',
    projectId: 'p-1',
    assignee: 'Eleanor Whitfield',
    priority: 'high',
    status: 'in-progress',
    dueDate: '2026-11-30',
    createdAt: '2026-11-12',
  },
  {
    id: 't-1002',
    title: 'Upload Beacon Hill route accessibility notes',
    projectId: 'p-2',
    assignee: 'Marcus Bell',
    priority: 'medium',
    status: 'review',
    dueDate: '2026-11-28',
    createdAt: '2026-11-14',
  },
  {
    id: 't-1003',
    title: 'Proof print and protest catalogue',
    projectId: 'p-3',
    assignee: 'Priya Raman',
    priority: 'high',
    status: 'in-progress',
    dueDate: '2026-12-02',
    createdAt: '2026-11-10',
  },
  {
    id: 't-1004',
    title: 'Recruit living heritage demonstrators',
    projectId: 'p-4',
    assignee: 'Adrienne Laveau',
    priority: 'high',
    status: 'todo',
    dueDate: '2026-12-05',
    createdAt: '2026-11-16',
  },
  {
    id: 't-1005',
    title: 'Draft adobe archive lecture brief',
    projectId: 'p-5',
    assignee: 'Tomás Rivera',
    priority: 'medium',
    status: 'todo',
    dueDate: '2026-12-08',
    createdAt: '2026-11-19',
  },
  {
    id: 't-1006',
    title: 'Schedule Pullman ranger-led tours',
    projectId: 'p-6',
    assignee: 'Grace Okafor',
    priority: 'medium',
    status: 'in-progress',
    dueDate: '2026-12-01',
    createdAt: '2026-11-11',
  },
  {
    id: 't-1007',
    title: 'Source studio craft partners',
    projectId: 'p-7',
    assignee: 'Jonah Feldman',
    priority: 'low',
    status: 'todo',
    dueDate: '2026-12-12',
    createdAt: '2026-11-17',
  },
  {
    id: 't-1008',
    title: 'Review Bloomsbury lecture transcripts',
    projectId: 'p-8',
    assignee: 'Imogen Hart',
    priority: 'medium',
    status: 'review',
    dueDate: '2026-11-27',
    createdAt: '2026-11-18',
  },
  {
    id: 't-1009',
    title: 'Archive Riverside open day photography',
    projectId: 'p-9',
    assignee: 'Dana Whitmore',
    priority: 'low',
    status: 'done',
    dueDate: '2026-11-10',
    createdAt: '2026-10-28',
  },
  {
    id: 't-1010',
    title: 'Translate oral history consent forms',
    projectId: 'p-10',
    assignee: 'Mei Lin Chen',
    priority: 'high',
    status: 'review',
    dueDate: '2026-11-29',
    createdAt: '2026-11-13',
  },
  {
    id: 't-1011',
    title: 'Finalize Garden District guide roster',
    projectId: 'p-11',
    assignee: 'Adrienne Laveau',
    priority: 'high',
    status: 'in-progress',
    dueDate: '2026-11-26',
    createdAt: '2026-11-09',
  },
  {
    id: 't-1012',
    title: 'Book Fenway ecology permits',
    projectId: 'p-12',
    assignee: 'Marcus Bell',
    priority: 'medium',
    status: 'todo',
    dueDate: '2026-12-15',
    createdAt: '2026-11-15',
  },
  {
    id: 't-1013',
    title: 'Publish November discovery digest',
    projectId: 'p-1',
    assignee: 'Priya Raman',
    priority: 'medium',
    status: 'done',
    dueDate: '2026-11-24',
    createdAt: '2026-11-08',
  },
  {
    id: 't-1014',
    title: 'Audit partner billing statements',
    projectId: 'p-3',
    assignee: 'Dana Whitmore',
    priority: 'low',
    status: 'todo',
    dueDate: '2026-12-09',
    createdAt: '2026-11-20',
  },
  {
    id: 't-1015',
    title: 'Refresh hero imagery for winter season',
    projectId: 'p-1',
    assignee: 'Jonah Feldman',
    priority: 'low',
    status: 'done',
    dueDate: '2026-11-20',
    createdAt: '2026-11-06',
  },
];

export const TEAM: TeamMember[] = [
  {
    id: 'u-1',
    name: 'Eleanor Whitfield',
    role: 'Curatorial Lead',
    team: 'Curation',
    email: 'eleanor@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T08:40:00-05:00',
  },
  {
    id: 'u-2',
    name: 'Marcus Bell',
    role: 'Field Programmes Manager',
    team: 'Programmes',
    email: 'marcus@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T08:31:00-05:00',
  },
  {
    id: 'u-3',
    name: 'Priya Raman',
    role: 'Editorial Director',
    team: 'Editorial',
    email: 'priya@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T09:15:00-05:00',
  },
  {
    id: 'u-4',
    name: 'Adrienne Laveau',
    role: 'Regional Producer, Gulf South',
    team: 'Programmes',
    email: 'adrienne@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-26T17:52:00-05:00',
  },
  {
    id: 'u-5',
    name: 'Tomás Rivera',
    role: 'Regional Producer, Southwest',
    team: 'Programmes',
    email: 'tomas@civicalmanac.org',
    status: 'away',
    lastActive: '2026-11-19T14:08:00-05:00',
  },
  {
    id: 'u-6',
    name: 'Grace Okafor',
    role: 'Partnerships Lead',
    team: 'Partnerships',
    email: 'grace@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-26T16:20:00-05:00',
  },
  {
    id: 'u-7',
    name: 'Jonah Feldman',
    role: 'Design & Production',
    team: 'Studio',
    email: 'jonah@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-25T11:45:00-05:00',
  },
  {
    id: 'u-8',
    name: 'Imogen Hart',
    role: 'Regional Producer, Europe',
    team: 'Programmes',
    email: 'imogen@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T06:12:00-05:00',
  },
  {
    id: 'u-9',
    name: 'Dana Whitmore',
    role: 'Archivist',
    team: 'Archives',
    email: 'dana@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-26T15:03:00-05:00',
  },
  {
    id: 'u-10',
    name: 'Mei Lin Chen',
    role: 'Community Liaison',
    team: 'Partnerships',
    email: 'mei@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T07:54:00-05:00',
  },
  {
    id: 'u-11',
    name: 'Samir Haddad',
    role: 'Platform Engineer',
    team: 'Technology',
    email: 'samir@civicalmanac.org',
    status: 'invited',
    lastActive: '2026-11-24T10:00:00-05:00',
  },
  {
    id: 'u-12',
    name: 'Nora Blake',
    role: 'Data & Insights Analyst',
    team: 'Editorial',
    email: 'nora@civicalmanac.org',
    status: 'active',
    lastActive: '2026-11-27T08:05:00-05:00',
  },
];

export const ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'l-1',
    timestamp: '2026-11-27T09:42:00-05:00',
    level: 'info',
    actor: 'Eleanor Whitfield',
    action: 'Opened programme dossier',
    target: 'Boston Maritime Heritage Season',
    source: 'console',
  },
  {
    id: 'l-2',
    timestamp: '2026-11-27T09:15:00-05:00',
    level: 'success',
    actor: 'Priya Raman',
    action: 'Published discovery digest',
    target: 'November · Week 4',
    source: 'editorial',
    detail: 'Digest delivered to 4,182 subscribers across the Boston and Philadelphia regions.',
  },
  {
    id: 'l-3',
    timestamp: '2026-11-27T08:58:00-05:00',
    level: 'warning',
    actor: 'System',
    action: 'Maps quota approaching threshold',
    target: 'Google Maps Platform',
    source: 'integration',
    detail: '82% of the monthly geocoding quota consumed. Interactive atlas may degrade after 100%.',
  },
  {
    id: 'l-4',
    timestamp: '2026-11-27T08:31:00-05:00',
    level: 'info',
    actor: 'Marcus Bell',
    action: 'Updated route notes',
    target: 'Beacon Hill Preservation Walks',
    source: 'console',
  },
  {
    id: 'l-5',
    timestamp: '2026-11-27T07:54:00-05:00',
    level: 'error',
    actor: 'Mei Lin Chen',
    action: 'Consent form upload failed',
    target: 'Chinatown Heritage Oral Histories',
    source: 'uploads',
    detail: 'PDF exceeded the 10 MB limit. The file was rejected and a retry has been queued.',
  },
  {
    id: 'l-6',
    timestamp: '2026-11-27T07:20:00-05:00',
    level: 'success',
    actor: 'System',
    action: 'Nightly discovery index refreshed',
    target: '5,980 events indexed',
    source: 'scheduler',
    detail: 'Regional search completed in 6m 12s with no blocked institutions.',
  },
  {
    id: 'l-7',
    timestamp: '2026-11-26T18:02:00-05:00',
    level: 'info',
    actor: 'Adrienne Laveau',
    action: 'Approved guide roster',
    target: 'Garden District Walking Season',
    source: 'console',
  },
  {
    id: 'l-8',
    timestamp: '2026-11-26T17:44:00-05:00',
    level: 'success',
    actor: 'Grace Okafor',
    action: 'Renewed partner agreement',
    target: 'Pullman National Historical Park',
    source: 'partnerships',
  },
  {
    id: 'l-9',
    timestamp: '2026-11-26T16:09:00-05:00',
    level: 'warning',
    actor: 'System',
    action: 'Slow response from event source',
    target: 'historicneworleanscollection.org',
    source: 'discovery',
    detail: 'Crawler response took 9.4s; results were returned from the previous cache snapshot.',
  },
  {
    id: 'l-10',
    timestamp: '2026-11-26T14:37:00-05:00',
    level: 'info',
    actor: 'Nora Blake',
    action: 'Exported monthly report',
    target: 'November performance summary',
    source: 'reports',
  },
  {
    id: 'l-11',
    timestamp: '2026-11-26T11:12:00-05:00',
    level: 'success',
    actor: 'Samir Haddad',
    action: 'Deployed console build',
    target: 'operations-console · 2026.11.26',
    source: 'deployments',
  },
  {
    id: 'l-12',
    timestamp: '2026-11-25T17:25:00-05:00',
    level: 'info',
    actor: 'Dana Whitmore',
    action: 'Deposited finds archive',
    target: 'Riverside Archaeological Open Days',
    source: 'archives',
  },
  {
    id: 'l-13',
    timestamp: '2026-11-25T15:40:00-05:00',
    level: 'warning',
    actor: 'System',
    action: 'Duplicate listing detected',
    target: 'Fenway Fens Ecology Walks',
    source: 'discovery',
    detail: 'Two partner calendars published the same walk with different start times; the later listing was suppressed.',
  },
  {
    id: 'l-14',
    timestamp: '2026-11-25T12:18:00-05:00',
    level: 'info',
    actor: 'Priya Raman',
    action: 'Edited programme summary',
    target: 'Archive of Print & Protest',
    source: 'editorial',
  },
  {
    id: 'l-15',
    timestamp: '2026-11-24T16:55:00-05:00',
    level: 'success',
    actor: 'Eleanor Whitfield',
    action: 'Confirmed exhibition loan',
    target: 'Boston Maritime Museum',
    source: 'curation',
  },
  {
    id: 'l-16',
    timestamp: '2026-11-24T10:03:00-05:00',
    level: 'error',
    actor: 'System',
    action: 'Webhook delivery failed',
    target: 'partner-feed · Philadelphia',
    source: 'integrations',
    detail: 'Endpoint returned HTTP 502 on three attempts. Delivery will be retried at the next scheduled window.',
  },
  {
    id: 'l-17',
    timestamp: '2026-11-23T18:21:00-05:00',
    level: 'info',
    actor: 'Imogen Hart',
    action: 'Requested transcript review',
    target: 'Bloomsbury Architectural Lectures',
    source: 'editorial',
  },
  {
    id: 'l-18',
    timestamp: '2026-11-23T09:12:00-05:00',
    level: 'success',
    actor: 'System',
    action: 'Accessibility audit passed',
    target: 'Beacon Hill Preservation Walks',
    source: 'audits',
  },
];

export const MONTHLY_METRICS: MonthlyMetric[] = [
  { month: 'Dec', label: 'Dec 2025', discoveries: 3120, programmes: 62, saves: 720, attendees: 1480 },
  { month: 'Jan', label: 'Jan 2026', discoveries: 3340, programmes: 68, saves: 780, attendees: 1620 },
  { month: 'Feb', label: 'Feb 2026', discoveries: 3610, programmes: 74, saves: 840, attendees: 1750 },
  { month: 'Mar', label: 'Mar 2026', discoveries: 3980, programmes: 81, saves: 910, attendees: 1910 },
  { month: 'Apr', label: 'Apr 2026', discoveries: 4260, programmes: 88, saves: 980, attendees: 2080 },
  { month: 'May', label: 'May 2026', discoveries: 4580, programmes: 94, saves: 1060, attendees: 2240 },
  { month: 'Jun', label: 'Jun 2026', discoveries: 4410, programmes: 89, saves: 1020, attendees: 2170 },
  { month: 'Jul', label: 'Jul 2026', discoveries: 4720, programmes: 97, saves: 1090, attendees: 2350 },
  { month: 'Aug', label: 'Aug 2026', discoveries: 5080, programmes: 104, saves: 1180, attendees: 2510 },
  { month: 'Sep', label: 'Sep 2026', discoveries: 5340, programmes: 112, saves: 1240, attendees: 2680 },
  { month: 'Oct', label: 'Oct 2026', discoveries: 5620, programmes: 118, saves: 1310, attendees: 2820 },
  { month: 'Nov', label: 'Nov 2026', discoveries: 5980, programmes: 126, saves: 1390, attendees: 2960 },
];

export const ACQUISITION_CHANNELS = [
  { label: 'Organic search', value: 46, color: '#9A3412' },
  { label: 'Direct visits', value: 24, color: '#1C1917' },
  { label: 'Partner referrals', value: 18, color: '#B45309' },
  { label: 'Social & newsletters', value: 12, color: '#78716C' },
];

export const DISCIPLINE_SESSIONS = [
  { label: 'Exhibitions', value: 214 },
  { label: 'Walking tours', value: 168 },
  { label: 'Lectures', value: 122 },
  { label: 'Living heritage', value: 86 },
  { label: 'Historic sites', value: 54 },
];

export const TASKS_STORAGE_KEY = 'civic_almanac_tasks_v1';

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Task[];
    }
  } catch {
    // Ignore storage read errors and fall back to the seeded task board.
  }
  return SEED_TASKS;
}

export function saveTasks(tasks: Task[]) {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage write errors.
  }
}

export function getProject(projectId: string): Project | undefined {
  return PROJECTS.find((project) => project.id === projectId);
}
