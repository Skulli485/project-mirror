// Auftrag 019 – project templates (P-020 gallery, P-033 template detail). Synthetic setups written for
// this reconstruction; view and download counts are invented demo numbers. There is no download:
// the gallery shows what a template contains, nothing is installed or exported.

export interface ProjectTemplate {
  slug: string;
  title: string;
  summary: string;
  category: 'Software' | 'Operations' | 'Marketing' | 'People';
  date: string;
  iso: string;
  views: number;
  downloads: number;
  states: readonly string[];
  labels: readonly string[];
  issues: readonly { title: string; state: string; label: string }[];
  /** Suggested views for the project. */
  suggestedViews: readonly ('Board' | 'Table' | 'Timeline' | 'Calendar')[];
  fits: string;
}

export const projectTemplates: readonly ProjectTemplate[] = [
  {
    slug: 'two-week-product-team',
    title: 'Two-week product team',
    summary:
      'Plan two-week cycles for a small product team: triage requests, plan the cycle, ship and review.',
    category: 'Software',
    date: 'Dec 1, 2026',
    iso: '2026-12-01',
    views: 312,
    downloads: 58,
    states: ['Triage', 'Planned', 'In progress', 'In review', 'Done'],
    labels: ['Feature', 'Bug', 'Chore', 'Request'],
    issues: [
      { title: 'Collect requests from the last cycle', state: 'Triage', label: 'Request' },
      { title: 'Write the cycle goal', state: 'Planned', label: 'Chore' },
      { title: 'Export keeps empty rows', state: 'In progress', label: 'Bug' },
      { title: 'Saved filters on the board', state: 'In review', label: 'Feature' },
    ],
    suggestedViews: ['Board', 'Table', 'Timeline'],
    fits: 'Teams of three to ten people who ship every week or two.',
  },
  {
    slug: 'bug-triage',
    title: 'Bug triage and QA',
    summary:
      'Take bug reports from first sighting to verified fix, with severity labels and a clear review step.',
    category: 'Software',
    date: 'Nov 30, 2026',
    iso: '2026-11-30',
    views: 204,
    downloads: 31,
    states: ['Reported', 'Confirmed', 'Fixing', 'Verifying', 'Closed'],
    labels: ['Severe', 'Major', 'Minor', 'Cosmetic'],
    issues: [
      { title: 'Login page loops after timeout', state: 'Confirmed', label: 'Severe' },
      { title: 'Date picker skips a month', state: 'Fixing', label: 'Major' },
      { title: 'Tooltip overlaps the close button', state: 'Verifying', label: 'Cosmetic' },
    ],
    suggestedViews: ['Board', 'Table'],
    fits: 'Teams that receive bug reports from several channels.',
  },
  {
    slug: 'help-desk',
    title: 'Help desk',
    summary:
      'Answer internal or customer questions from one queue, with response targets and escalation.',
    category: 'Operations',
    date: 'Nov 28, 2026',
    iso: '2026-11-28',
    views: 188,
    downloads: 27,
    states: ['New', 'Waiting on us', 'Waiting on them', 'Solved'],
    labels: ['Access', 'Hardware', 'Billing', 'How-to'],
    issues: [
      { title: 'New laptop for the design team', state: 'New', label: 'Hardware' },
      { title: 'Reset access to the shared drive', state: 'Waiting on us', label: 'Access' },
      { title: 'How do I export a report?', state: 'Solved', label: 'How-to' },
    ],
    suggestedViews: ['Table', 'Board'],
    fits: 'Small support or IT teams answering a steady stream of questions.',
  },
  {
    slug: 'open-source-maintainers',
    title: 'Open-source maintainers',
    summary:
      'Keep incoming issues, contributions and releases of an open project in one calm overview.',
    category: 'Software',
    date: 'Nov 26, 2026',
    iso: '2026-11-26',
    views: 176,
    downloads: 22,
    states: ['Incoming', 'Accepted', 'In progress', 'Released'],
    labels: ['Good first issue', 'Docs', 'Breaking', 'Security'],
    issues: [
      { title: 'Document the config file', state: 'Accepted', label: 'Docs' },
      { title: 'Drop support for the old format', state: 'Incoming', label: 'Breaking' },
      { title: 'Release notes for the next version', state: 'In progress', label: 'Docs' },
    ],
    suggestedViews: ['Board', 'Timeline'],
    fits: 'Maintainers and small core teams of open projects.',
  },
  {
    slug: 'content-calendar',
    title: 'Content calendar',
    summary:
      'Plan articles, videos and posts from idea to published, with a calendar of what goes out when.',
    category: 'Marketing',
    date: 'Nov 22, 2026',
    iso: '2026-11-22',
    views: 151,
    downloads: 19,
    states: ['Idea', 'Drafting', 'Editing', 'Scheduled', 'Published'],
    labels: ['Article', 'Video', 'Newsletter', 'Social'],
    issues: [
      { title: 'Guide: first week with the tool', state: 'Editing', label: 'Article' },
      { title: 'Monthly newsletter', state: 'Scheduled', label: 'Newsletter' },
      { title: 'Short video: keyboard shortcuts', state: 'Idea', label: 'Video' },
    ],
    suggestedViews: ['Calendar', 'Board'],
    fits: 'Content and marketing teams publishing on several channels.',
  },
  {
    slug: 'incident-response',
    title: 'Incident response',
    summary:
      'Record incidents as they happen, assign a lead, track follow-ups and close with a short review.',
    category: 'Operations',
    date: 'Nov 18, 2026',
    iso: '2026-11-18',
    views: 132,
    downloads: 16,
    states: ['Open', 'Mitigating', 'Monitoring', 'Reviewed'],
    labels: ['Outage', 'Degraded', 'Follow-up'],
    issues: [
      { title: 'Search results slow for 20 minutes', state: 'Reviewed', label: 'Degraded' },
      { title: 'Add an alert for queue length', state: 'Open', label: 'Follow-up' },
    ],
    suggestedViews: ['Table', 'Timeline'],
    fits: 'Teams on call for a service, from two people upwards.',
  },
  {
    slug: 'onboarding',
    title: 'Team onboarding',
    summary:
      'Give every new person the same first two weeks: accounts, introductions, first tasks and a check-in.',
    category: 'People',
    date: 'Nov 14, 2026',
    iso: '2026-11-14',
    views: 118,
    downloads: 14,
    states: ['Before day one', 'Week one', 'Week two', 'Done'],
    labels: ['Accounts', 'Meet', 'Learn', 'Check-in'],
    issues: [
      { title: 'Create accounts and send invites', state: 'Before day one', label: 'Accounts' },
      { title: 'Meet the team leads', state: 'Week one', label: 'Meet' },
      { title: 'First small change shipped', state: 'Week two', label: 'Learn' },
    ],
    suggestedViews: ['Board', 'Calendar'],
    fits: 'Any team that hires more than a few people a year.',
  },
  {
    slug: 'event-planning',
    title: 'Event planning',
    summary:
      'Plan a meetup or a small conference: venue, speakers, schedule, promotion and the day itself.',
    category: 'Marketing',
    date: 'Nov 9, 2026',
    iso: '2026-11-09',
    views: 97,
    downloads: 11,
    states: ['To plan', 'Booked', 'Ready', 'Done'],
    labels: ['Venue', 'Speakers', 'Promotion', 'On the day'],
    issues: [
      { title: 'Shortlist three venues', state: 'Booked', label: 'Venue' },
      { title: 'Confirm the schedule', state: 'To plan', label: 'Speakers' },
      { title: 'Print badges', state: 'To plan', label: 'On the day' },
    ],
    suggestedViews: ['Timeline', 'Calendar'],
    fits: 'Small teams organising events a few times a year.',
  },
];

export const templateRoute = (entry: ProjectTemplate) => `/templates/${entry.slug}`;
