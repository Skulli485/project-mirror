// Auftrag 014 – S3: synthetic, locally authored homepage content. No reference copy, no real
// people, companies, products or third-party brands. Values are placeholders for Phase 05 content.
import * as releaseData from '../../data/releases.ts';

export const languages = [
  'English',
  'Deutsch',
  'Français',
  'Español',
  'Português',
  'Italiano',
  'Nederlands',
  'Polski',
  'Svenska',
  'Türkçe',
  '日本語',
  '한국어',
  '简体中文',
  'Ελληνικά',
] as const;

export const importSteps = [
  { label: 'Connect the old tracker', detail: 'Read-only access token', done: true },
  { label: 'Choose a space and project', detail: 'Studio · Field notes', done: true },
  { label: 'Review and import', detail: 'Map states and fields', done: false },
] as const;

export const importSources = [
  'Spreadsheet',
  'Plain JSON',
  'Markdown folder',
  'CSV export',
] as const;

export const stateMapping = [
  ['Inbox', 'Backlog'],
  ['Next up', 'Todo'],
  ['Doing', 'In Progress'],
  ['Shipped', 'Done'],
  ['Parked', 'Canceled'],
] as const;

export const founderQuote = {
  text: 'Automate what repeats. Keep the decisions that matter with the people who own the work.',
  name: 'Ilse Vantongeren',
  role: 'Project lead, Project Mirror (fictional)',
  initials: 'IV',
};

export const teams = ['Northwind Studio', 'Kestrel Labs', 'Harbor & Pine', 'Quillfield'] as const;

export const testimonials = [
  {
    org: 'Northwind Studio',
    text: 'We moved our sprint board, docs and the weekly report into one place. The agents draft, we decide, and the board finally reflects what is really happening.',
    name: 'Rhea Calloway',
    role: 'Operations lead, Northwind Studio',
    initials: 'RC',
  },
  {
    org: 'Kestrel Labs',
    text: 'Twelve small automations replaced a pile of reminders. Nobody misses the reminders.',
    name: 'Tomasz Wierzba',
    role: 'Founder, Kestrel Labs',
    initials: 'TW',
  },
  {
    org: 'Harbor & Pine',
    text: 'Clients see their own project, agents prepare the status notes, and our Fridays got quieter.',
    name: 'Amara Osei',
    role: 'Partner, Harbor & Pine',
    initials: 'AO',
  },
  {
    org: 'Quillfield',
    text: 'Editorial, design and engineering share one calendar now. Drafts arrive with a checklist instead of a question.',
    name: 'Ilse Vantongeren',
    role: 'Managing editor, Quillfield',
    initials: 'IV',
  },
  {
    org: 'Lanternworks',
    text: 'We self-host it next to our build servers. Agents pick up the boring tickets overnight and leave a summary for the morning.',
    name: 'Bastien Morel',
    role: 'Engineering manager, Lanternworks',
    initials: 'BM',
  },
  {
    org: 'Saltmarsh Co-op',
    text: 'Volunteers get a simple board, the treasurer gets a report, and nobody has to chase anyone on Sunday evening.',
    name: 'Nia Okonjo',
    role: 'Coordinator, Saltmarsh Co-op',
    initials: 'NO',
  },
] as const;

export const integrationCards = [
  {
    title: 'Assistant connector',
    lead: 'Over 120 actions through one local endpoint.',
    code: [
      '$ mirror connect --assistant local',
      '  endpoint http://localhost:4400/assist',
      'connected: 124 actions available',
      '',
      '> take LHS-42',
      '  ● issue.get  ● issue.assign',
      '  ● comment.create',
      'LHS-42 is now assigned to you.',
    ],
  },
  {
    title: 'HTTP API',
    lead: 'Every action in the interface has one call.',
    code: [
      '$ curl http://localhost:4400/api/issues \\',
      '    -H "Authorization: Bearer $LOCAL_TOKEN"',
      '',
      '[',
      '  { "key": "LHS-42",',
      '    "title": "Rotate the sample token",',
      '    "state": "todo" }',
      ']',
    ],
  },
] as const;

export const featureStrip = [
  {
    title: 'Webhooks',
    text: 'Your endpoint receives a POST when an issue changes.',
    tag: 'issue.updated',
  },
  { title: 'Commits', text: 'A merged change can move its issue to done.', tag: 'closes LHS-42' },
  {
    title: 'API reference',
    text: 'Every route and field, served by your instance.',
    tag: '/reference',
  },
] as const;

export const agentModes = [
  {
    title: 'Inside the app',
    lead: 'No code required. Configure it once and it runs on your instance.',
    rows: [
      ['Runs on', 'your instance'],
      ['Model', 'any provider, your own key'],
      ['Skills', 'write, upload or import'],
      ['Tools', '18 integrations · 240 tools'],
      ['Memory', 'remembers the thread'],
      ['Built on', 'an open TypeScript runtime'],
    ],
  },
  {
    title: 'On your machine',
    lead: 'Runs next to your code with the command-line agent you already use.',
    rows: [
      ['Runs on', 'your laptop or a server'],
      ['Model', 'your CLI’s model and plan'],
      ['Skills', 'the ones your CLI already has'],
      ['Tools', '18 integrations · 240 tools'],
      ['Memory', 'resumes the terminal session'],
      ['Works with', 'terminal agents, editor agents, scripts'],
    ],
  },
] as const;

// C-AGT-03 – generic runner types behind the "more" popover (no product names, DESIGN).
export const moreRunners = [
  'Local model runners',
  'Container sandboxes',
  'Scheduled CI jobs',
  'Remote SSH hosts',
  'Your own command',
] as const;

export const userQuote = {
  text: 'Moved the whole home-lab backlog over in one evening. Tracking work for my small agent crew finally feels calm.',
  name: 'Noor Haddadi',
  handle: '@noor.builds (fictional)',
  initials: 'NH',
};

export const workOrders = [
  {
    id: 'ENG-214',
    team: 'Software teams',
    agent: 'Code helper',
    start: 'Assigned to the agent',
    text: 'The lead writes the issue, an agent drafts the change, an engineer reviews it.',
    stamp: 'In review',
    tone: 'violet',
  },
  {
    id: 'TXT-31',
    team: 'Content and marketing',
    agent: 'Writer',
    start: 'Every day at 9:00',
    text: 'Editors get a first draft every morning.',
    stamp: 'In review',
    tone: 'violet',
  },
  {
    id: 'OPS-88',
    team: 'Solo founders',
    agent: 'Planner',
    start: 'Linked issues',
    text: 'One person and a few agents. You approve what ships.',
    stamp: 'Approved',
    tone: 'jade',
  },
  {
    id: 'CLT-12',
    team: 'Agencies and studios',
    agent: 'Status writer',
    start: 'Every Friday at 16:00',
    text: 'Each client sees only their project. An agent writes the Friday report.',
    stamp: 'In review',
    tone: 'violet',
  },
  {
    id: 'HLP-205',
    team: 'Support desks',
    agent: 'Triage',
    start: 'A web form',
    text: 'Every request becomes an issue, sorted before you open it.',
    stamp: 'Triaged',
    tone: 'indigo',
  },
  {
    id: 'SOC-57',
    team: 'Social media',
    agent: 'Scheduler',
    start: 'Every Monday at 9:00',
    text: 'Next week’s posts are drafted and waiting for approval.',
    stamp: 'Queued',
    tone: 'ember',
  },
] as const;

export const manageTabs = ['Goals', 'Cycles', 'Dashboards', 'Roles'] as const;

// S4 · C-MNG-01 – heading and lead per area tab (own wording; the H2 changes per tab, MEASURED).
export const manageAreas = [
  {
    id: 'goals',
    label: 'Goals',
    title: ['See which goals', 'are slipping'],
    lead: 'Give a goal its issues and a due date. It shows On track, At risk or Off track by comparing finished work with the time already used.',
  },
  {
    id: 'cycles',
    label: 'Cycles',
    title: ['Close one sprint and', 'open the next at once'],
    lead: 'Open work moves into the next sprint. Finished work stays with the old one, so it still shows what the sprint delivered.',
  },
  {
    id: 'dashboards',
    label: 'Dashboards',
    title: ['Build a dashboard', 'from ready widgets'],
    lead: 'Place widgets on a grid and size them. Everyone on the project sees the same numbers.',
  },
  {
    id: 'roles',
    label: 'Roles',
    title: ['Decide who may do', 'what in each project'],
    lead: 'Every person and every agent gets a role per project. A role is a set of ticks for reading, creating, editing and deleting.',
  },
] as const;

// C-MNG-02 – "Health" popover: how the At-risk state is derived (numbers match goalDemo).
export const goalHealth = {
  state: 'At risk',
  doneShare: 64, // 14 of 22 issues
  timeShare: 85, // day 80 of 94 (Sep 1 → Dec 4)
  rules: [
    ['On track', 'done share at most 10 points behind the time used'],
    ['At risk', '10 to 25 points behind'],
    ['Off track', 'more than 25 points behind'],
  ],
} as const;

// S4 · Cycles demo (synthetic sprint board, context menu and confirmation dialog).
export const cyclesDemo = {
  sprint: 'Sprint 8',
  dates: 'Nov 30 – Dec 13 · 2 days left',
  goal: 'Ship the public status page',
  progress: { done: 11, total: 19, behind: 2 },
  menu: ['Edit sprint', 'Move 8 open issues', 'Finish sprint', 'Start next sprint today'],
  dialog: {
    title: 'Start the next sprint today',
    text: 'Sprint 8 closes today and cannot be reopened. Sprint 9 starts today and ends on Dec 27. 8 open issues move to it; finished and cancelled issues stay with Sprint 8.',
    cancel: 'Cancel',
    confirm: 'Start next sprint',
  },
  // Auftrag 021 (DL-065/067): column totals match the header (11 of 19 done, 8 open); up to three
  // cards per column are drawn, the board fades out at the bottom like the reference.
  columns: [
    {
      name: 'Todo',
      tone: 'muted',
      count: 3,
      cards: [
        ['STS-31', 'Help article: set up a status page', '3h', 'docs', 'Dec 9'],
        ['STS-34', 'Record a two-minute walkthrough', '4h', 'launch', 'Dec 8'],
        ['STS-36', 'Reply template for status questions', '1h', 'support', 'Dec 8'],
      ],
    },
    {
      name: 'In progress',
      tone: 'amber',
      count: 3,
      cards: [
        ['STS-28', 'Email subscribers about the launch', '2h', 'launch', 'Dec 11'],
        ['STS-22', 'Status page v2: public layout', '8h', 'feature', 'Dec 10'],
        ['STS-33', 'Subscribe form on the status page', '5h', 'feature', 'Dec 9'],
      ],
    },
    {
      name: 'In review',
      tone: 'indigo',
      count: 2,
      cards: [
        ['STS-29', 'Press kit: screenshots and logo files', '3h', 'launch', 'Dec 11'],
        ['STS-26', 'Changelog post for the launch', '2h', 'docs', 'Dec 10'],
      ],
    },
    {
      name: 'Done',
      tone: 'jade',
      count: 11,
      cards: [
        ['STS-17', 'Ninety-day uptime bars', '6h', 'feature', 'Dec 7'],
        ['STS-12', 'Incident history list', '5h', 'feature', 'Dec 4'],
        ['STS-15', 'Status colours for both themes', '2h', 'design', 'Dec 3'],
      ],
    },
  ],
} as const;

// S4 · Dashboards demo (synthetic widget values, bar and ring chart, widget picker).
export const dashboardsDemo = {
  boards: ['Overview', 'Launch', 'Support', 'Agents'],
  counters: [
    ['Issues', 148],
    ['Open', 57],
    ['In progress', 12],
  ],
  throughput: {
    // Auftrag 021 (DL-067): 12 weeks like the reference widget (was 8).
    weeks: [
      'Aug 31',
      'Sep 7',
      'Sep 14',
      'Sep 21',
      'Sep 28',
      'Oct 5',
      'Oct 12',
      'Oct 19',
      'Oct 26',
      'Nov 2',
      'Nov 9',
      'Nov 16',
    ],
    created: [7, 10, 9, 13, 9, 12, 8, 14, 11, 10, 13, 6],
    closed: [5, 8, 10, 8, 7, 10, 11, 9, 12, 13, 11, 8],
  },
  // Auftrag 021 (DL-065): "Pulse" widget below the charts (reference: whole project, by day); the
  // values are synthetic activity levels 0–4 for the last 28 days.
  pulse: [1, 2, 0, 3, 2, 4, 1, 0, 2, 3, 3, 1, 4, 2, 0, 1, 3, 2, 4, 3, 1, 0, 2, 4, 3, 2, 1, 3],
  breakdown: [
    ['Backlog', 22, 'muted'],
    ['Todo', 18, 'slate'],
    ['In progress', 12, 'amber'],
    ['In review', 5, 'indigo'],
    ['Done', 86, 'jade'],
    ['Cancelled', 5, 'ink'],
  ],
  picker: {
    title: 'Add widgets',
    hint: 'Drag a widget onto the dashboard.',
    filters: ['All', 'Issues', 'Agents'],
    widgets: [
      ['Issue count', 'Issues matching a filter', true],
      ['Breakdown', 'Issues split by state, priority or owner', false],
      ['Throughput', 'Issues created and closed per week', false],
    ],
  },
} as const;

// S4 · Roles demo (synthetic members, roles and a permission matrix).
export const rolesDemo = {
  project: 'Lighthouse',
  breadcrumb: ['Lighthouse', 'Settings', 'Members'],
  filters: ['All', 'People', 'Agents'],
  members: [
    ['RC', 'Rhea Calloway', '@rhea', 'Owner', 'Europe/Lisbon', false],
    ['TW', 'Tomasz Wierzba', '@tomasz', 'Contributor', 'Europe/Warsaw', false],
    ['AO', 'Amara Osei', '@amara', 'Reviewer', 'Africa/Accra', false],
    ['TR', 'Triage agent', 'agent', 'Contributor', '', true],
    ['WR', 'Writer agent', 'agent', 'Viewer', '', true],
  ],
  editor: {
    title: 'Edit role',
    name: 'Contributor',
    actions: ['Read', 'Create', 'Edit', 'Delete'],
    resources: [
      ['Work items', [true, true, true, false]],
      ['Goals', [true, false, false, false]],
      ['Cycles', [true, true, true, false]],
      ['Agents', [true, false, false, false]],
      ['Agent schedules', [true, false, false, false]],
    ],
    cancel: 'Cancel',
    save: 'Save role',
  },
} as const;

export const goalDemo = {
  title: 'Public status page launch',
  chips: ['Active', 'Owner · Rhea C.', 'High', 'Sep 1, 2026', 'Dec 4, 2026'],
  stats: [
    { label: 'Done', value: '14', unit: 'of 22' },
    { label: 'Pace', value: '2.4', unit: 'per week, last 28 days' },
    { label: 'Expected finish', value: 'Dec 10', unit: '6 days after target' },
  ],
  people: [
    ['RC', 'Rhea Calloway', 6],
    ['TW', 'Tomasz Wierzba', 4],
    ['AO', 'Amara Osei', 3],
    ['IV', 'Ilse Vantongeren', 1],
  ],
  byState: [
    ['Done', 14, 'jade'],
    ['In progress', 3, 'amber'],
    ['Todo', 3, 'indigo'],
    ['Backlog', 2, 'muted'],
  ],
} as const;

export const deployOptions = [
  { title: 'Managed instance', badge: 'Hosted', command: 'about 5 min, updates in one click' },
  { title: 'One-click platform', badge: 'Recommended', command: 'one click, secrets generated' },
  { title: 'Container compose', badge: '', command: 'docker compose up -d' },
  { title: 'Self-hosted PaaS', badge: '', command: 'paste compose.selfhost.yml' },
  { title: 'Kubernetes', badge: '', command: 'helm install mirror charts/mirror -f values.yaml' },
] as const;

export const reviewSummary = { score: '4.8', count: 9 };

export const reviews = [
  {
    quote: '“Each agent has its own account”',
    text: 'Agents pick up tickets, update their progress, comment and hand work to each other.',
    name: 'Jonah P.',
    note: 'runs a team of agents',
  },
  {
    quote: '“Delegation at the level I needed”',
    text: 'I hit the limits of a free plan elsewhere. Moved everything over in an afternoon.',
    name: 'Mireille D.',
    note: 'switched last spring',
  },
  {
    quote: '“Finally no per-seat maths”',
    text: 'I tried many trackers. This is the first one where adding people is not a budget meeting.',
    name: 'Kai L.',
    note: 'tried many trackers',
  },
] as const;

// Auftrag 019: releases come from the shared dataset (changelog pages, feed); the homepage shows the
// four newest and the marquee the changes waiting on main.
export const nextRelease = {
  changes: releaseData.nextRelease.changes,
  items: [
    'Board filters remember the last view',
    'Faster import preview',
    'Calendar keyboard shortcuts',
    'Agent run retries',
    'Dark-mode chart colours',
    'Webhook signing',
    'Bulk label edits',
  ],
};

export const releases = releaseData.releaseList.slice(0, 4);

export const footerColumns = [
  {
    title: 'Product',
    links: [
      'Agents',
      'Agent analytics',
      'Views',
      'Docs',
      'Notes',
      'Dashboards',
      'Reports',
      'Initiatives',
      'Cycles',
      'Requests',
      'All features',
    ],
  },
  { title: 'Pricing', links: ['Hosted', 'Self-hosted', 'Teams', 'Account'] },
  { title: 'Compare', links: ['Spreadsheets', 'Sticky notes', 'Email threads', 'Chat channels'] },
  {
    title: 'Deploy',
    links: [
      'Self-hosting',
      'One-click platform',
      'Container compose',
      'Self-hosted PaaS',
      'Kubernetes',
    ],
  },
  {
    title: 'Resources',
    links: [
      'Changelog',
      'Blog',
      'Templates',
      'Integrations',
      'Referral program',
      'Help desk',
      'Open-source maintainers',
      'Telemetry',
      'Issue tracker',
    ],
  },
] as const;
