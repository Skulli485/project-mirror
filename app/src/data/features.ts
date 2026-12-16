// Auftrag 019 – Priorität A: feature hub (T-FEATURE-HUB, P-003) and ten feature pages (T-FEATURE,
// P-006…P-015). Structure after the reference template (hero with product figure, alternating
// split sections, icon grid, FAQ); all copy is original and describes the fictional product.
import { agentModes } from '../components/sections/content.ts';
import { tryPreview, type MarketingPage } from './page-model.ts';

const featuresCrumb = { label: 'Features', href: '/features' } as const;
const selfHost = { label: 'Self-host', href: '/self-hosted', variant: 'inverse' } as const;

function feature(
  page: Omit<MarketingPage, 'template' | 'breadcrumb'> & {
    crumbs?: MarketingPage['breadcrumb'];
  },
): MarketingPage {
  const { crumbs = [], ...rest } = page;
  return { ...rest, template: 'T-FEATURE', breadcrumb: [featuresCrumb, ...crumbs] };
}

export const featurePages: readonly MarketingPage[] = [
  feature({
    route: '/features/agents',
    label: 'Agents',
    summary: 'Agents take an issue, do the routine part and hand it back for review.',
    title: 'Agents that take an issue and hand it back',
    description:
      'Assign routine issues to agents with their own accounts. They comment, update progress and return the work for a person to approve.',
    hero: {
      kicker: 'Agents',
      title: 'Agents take the routine, people keep the decisions',
      lead: 'Every agent has its own account, role and history. Assign it an issue like you would a colleague; it reports progress in comments and hands the result back for review.',
      actions: [tryPreview, selfHost],
      demo: 'delegation',
    },
    blocks: [
      {
        kind: 'split',
        eyebrow: 'Assign',
        title: 'Hand over an issue in one step',
        text: 'Pick an agent from the assignee list. It reads the description, the linked docs and the comments, then posts a plan before it starts.',
        points: [
          'Agents appear in the same people picker as the team',
          'A plan comment arrives before any change is made',
          'Stop or reassign at any time',
        ],
        demo: 'mentions',
      },
      {
        kind: 'grid',
        eyebrow: 'Control',
        title: 'Rules that stay with the project',
        items: [
          {
            icon: 'key',
            title: 'Your model, your key',
            text: 'Agents call the provider you configure. Nothing is resold or metered here.',
          },
          {
            icon: 'shield',
            title: 'Roles like everyone else',
            text: 'An agent can only read and change what its project role allows.',
          },
          {
            icon: 'clock',
            title: 'Schedules',
            text: 'Run a check every morning or after each release, with a visible history.',
          },
          {
            icon: 'git',
            title: 'Review before merge',
            text: 'Code changes stay drafts until a person approves them.',
          },
          {
            icon: 'file',
            title: 'Skills as files',
            text: 'Write, upload or import the instructions an agent follows.',
          },
          {
            icon: 'layers',
            title: 'Full trail',
            text: 'Every run keeps its prompt, tool calls and result next to the issue.',
          },
        ],
      },
      {
        kind: 'table',
        eyebrow: 'Two ways to run',
        title: 'Inside the app or on your machine',
        columns: ['', agentModes[0].title, agentModes[1].title],
        rows: agentModes[0].rows.map((row, index) => [
          row[0],
          row[1],
          agentModes[1].rows[index]?.[1] ?? '',
        ]),
      },
      {
        kind: 'cards',
        title: 'Related',
        routes: ['/features/agents/analytics', '/features/requests', '/integrations'],
      },
      {
        kind: 'faq',
        title: 'Questions about agents',
        items: [
          {
            q: 'Do agents work without a person in the loop?',
            a: 'They can run on their own, but every change they propose can be set to require approval. The default in the demo is review before anything ships.',
          },
          {
            q: 'Which models are supported?',
            a: 'In this reconstruction no model is connected; the screens show the intended flow with synthetic data.',
          },
        ],
      },
    ],
  }),
  feature({
    route: '/features/agents/analytics',
    label: 'Agent analytics',
    summary: 'Cost, duration and failure reasons of every agent run.',
    title: 'Agent analytics: cost, runs and failures',
    description:
      'See what each agent run costs, how long it takes and why runs fail, per agent, project and model.',
    crumbs: [{ label: 'Agents', href: '/features/agents' }],
    hero: {
      kicker: 'Agent analytics',
      title: 'See what your agents cost and where their runs fail',
      lead: 'Each run records its tokens, duration and outcome. Dashboards add them up per agent, project and model, so a costly or failing agent shows up before the invoice does.',
      actions: [tryPreview],
      demo: 'dashboards',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Measured per run',
        title: 'Numbers that explain a run',
        items: [
          {
            icon: 'wallet',
            title: 'Cost',
            text: 'Tokens in and out, priced with the rates you enter.',
          },
          { icon: 'clock', title: 'Duration', text: 'Queue time and run time, kept apart.' },
          {
            icon: 'flag',
            title: 'Failure reason',
            text: 'Timeout, tool error, refused permission or a rejected review.',
          },
          {
            icon: 'chart',
            title: 'Trend',
            text: 'Weekly totals per agent with the change against last week.',
          },
        ],
      },
      {
        kind: 'table',
        eyebrow: 'Example week',
        title: 'Runs by agent',
        lead: 'Synthetic sample data.',
        columns: ['Agent', 'Runs', 'Failed', 'Median time', 'Cost'],
        rows: [
          ['Triage', '214', '3', '0:41', '€4.10'],
          ['Writer', '37', '1', '3:12', '€6.85'],
          ['Code helper', '58', '9', '7:30', '€18.20'],
          ['Status writer', '12', '0', '1:05', '€0.90'],
        ],
        note: 'All figures are fictional demonstration values.',
      },
      {
        kind: 'split',
        eyebrow: 'Budgets',
        title: 'Stop a run before it gets expensive',
        text: 'Set a monthly limit per agent or project. When it is reached, new runs wait for a person to raise it.',
        demo: 'schedules',
        reverse: true,
      },
      {
        kind: 'cards',
        title: 'Related',
        routes: ['/features/agents', '/features/dashboards'],
      },
    ],
  }),
  feature({
    route: '/features/views',
    label: 'Views',
    summary: 'Board, table, timeline and calendar over the same issues.',
    title: 'Board, table, timeline and calendar views',
    description:
      'Look at the same issues as a board, a table, a timeline or a calendar. Filters and grouping are saved per view.',
    hero: {
      kicker: 'Views',
      title: 'One list of issues, four ways to look at it',
      lead: 'A view is a saved way of looking at work. Switch between board, table, timeline and calendar without copying anything.',
      actions: [tryPreview],
      demo: 'board',
    },
    blocks: [
      {
        kind: 'split',
        eyebrow: 'Table',
        title: 'Sort and edit many issues at once',
        text: 'The table shows every field as a column. Select rows to change state, owner or label in bulk.',
        demo: 'table',
      },
      {
        kind: 'split',
        eyebrow: 'Timeline',
        title: 'See what overlaps before it collides',
        text: 'Bars show start and due dates. Dependencies draw a line, so a late task shows who waits on it.',
        demo: 'timeline',
        reverse: true,
      },
      {
        kind: 'split',
        eyebrow: 'Calendar',
        title: 'Deadlines and releases by day',
        text: 'A month grid for due dates, launches and recurring agent schedules.',
        demo: 'calendar',
      },
      {
        kind: 'grid',
        eyebrow: 'Saved views',
        title: 'Everyone keeps their own lens',
        items: [
          {
            icon: 'filter',
            title: 'Filters',
            text: 'Combine state, label, owner and date rules.',
          },
          {
            icon: 'layers',
            title: 'Grouping',
            text: 'Group by state, owner, priority or project.',
          },
          {
            icon: 'users',
            title: 'Shared or personal',
            text: 'Share a view with the project or keep it to yourself.',
          },
        ],
      },
      { kind: 'cards', title: 'Related', routes: ['/features/dashboards', '/features/reports'] },
    ],
  }),
  feature({
    route: '/features/docs',
    label: 'Docs',
    summary: 'Specs and notes in the same project as the issues they describe.',
    title: 'Docs next to the issues they describe',
    description:
      'Write specs, decisions and how-tos inside the project. Link them to issues and let agents read them as context.',
    hero: {
      kicker: 'Docs',
      title: 'A team wiki that lives next to the work',
      lead: 'Write the spec in the same project as its issues. Mention an issue and it links both ways; agents read the doc before they start.',
      actions: [tryPreview],
      demo: 'mentions',
      art: 'watcher',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Writing',
        title: 'Plain pages, no ceremony',
        items: [
          {
            icon: 'file',
            title: 'Markdown first',
            text: 'Headings, lists, tables and code blocks with a live preview.',
          },
          {
            icon: 'message',
            title: 'Comments in the margin',
            text: 'Discuss a paragraph without editing it.',
          },
          {
            icon: 'refresh',
            title: 'History',
            text: 'Every save is a version you can compare and restore.',
          },
          {
            icon: 'bot',
            title: 'Context for agents',
            text: 'Linked docs are part of what an agent reads first.',
          },
        ],
      },
      {
        kind: 'split',
        eyebrow: 'Links',
        title: 'Mention an issue, get a link both ways',
        text: 'Type the issue key in a doc. The issue shows the doc in its sidebar, so nobody has to remember where the spec lives.',
        demo: 'board',
        reverse: true,
      },
      { kind: 'cards', title: 'Related', routes: ['/features/notes', '/features/agents'] },
    ],
  }),
  feature({
    route: '/features/notes',
    label: 'Notes',
    summary: 'Sticky-note boards for brainstorming that turn into issues.',
    title: 'Sticky-note boards that turn into issues',
    description:
      'Brainstorm on a board of sticky notes, cluster the ideas and turn the good ones into issues with one action.',
    hero: {
      kicker: 'Notes',
      title: 'Brainstorm on notes, keep the best ideas as issues',
      lead: 'A free canvas for a workshop or a quick sort. When a note is worth doing, turn it into an issue; the note keeps a link to it.',
      actions: [tryPreview],
      art: 'audience',
    },
    blocks: [
      {
        kind: 'steps',
        eyebrow: 'From idea to issue',
        title: 'Three moves',
        steps: [
          { title: 'Collect', text: 'Everyone adds notes at the same time, agents included.' },
          { title: 'Cluster', text: 'Drag notes into groups and name each group.' },
          {
            title: 'Convert',
            text: 'Turn a note or a whole group into issues in the project you choose.',
          },
        ],
      },
      {
        kind: 'grid',
        eyebrow: 'Board',
        title: 'Built for a workshop hour',
        items: [
          { icon: 'sticky', title: 'Colours', text: 'Five colours for themes or votes.' },
          { icon: 'users', title: 'Live cursors', text: 'See who is moving what.' },
          { icon: 'zap', title: 'Timer', text: 'A shared timer for silent writing rounds.' },
        ],
      },
      { kind: 'cards', title: 'Related', routes: ['/features/docs', '/compare/sticky-notes'] },
    ],
  }),
  feature({
    route: '/features/dashboards',
    label: 'Dashboards',
    summary: 'Widgets on a grid that show where a project stands.',
    title: 'Dashboards for issues and agents',
    description:
      'Build a dashboard from ready widgets: counters, breakdowns and throughput charts for issues and agent runs.',
    hero: {
      kicker: 'Dashboards',
      title: 'Dashboards that show where each project stands',
      lead: 'Drop widgets on a grid and size them. Everyone on the project sees the same numbers, updated as work moves.',
      actions: [tryPreview],
      demo: 'dashboards',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Widgets',
        title: 'Start from what you need to know',
        items: [
          { icon: 'target', title: 'Counters', text: 'Open, in progress, overdue.' },
          { icon: 'chart', title: 'Throughput', text: 'Created against closed, per week.' },
          { icon: 'layers', title: 'Breakdown', text: 'By state, priority or owner.' },
          { icon: 'bot', title: 'Agent runs', text: 'Runs, failures and cost per agent.' },
        ],
      },
      {
        kind: 'split',
        eyebrow: 'Goals',
        title: 'Put a goal next to its numbers',
        text: 'Add a goal widget to see its health beside the throughput that drives it.',
        demo: 'goals',
        reverse: true,
      },
      {
        kind: 'cards',
        title: 'Related',
        routes: ['/features/reports', '/features/agents/analytics'],
      },
    ],
  }),
  feature({
    route: '/features/reports',
    label: 'Reports',
    summary: 'Cumulative flow and cycle time that show where work waits.',
    title: 'Reports: cumulative flow and cycle time',
    description:
      'Find where work piles up with cumulative flow, cycle time and throughput reports built from issue history.',
    hero: {
      kicker: 'Reports',
      title: 'Reports that show where work gets stuck',
      lead: 'Every state change is recorded. Reports turn that history into the questions a team actually asks: where does work wait, and for how long?',
      actions: [tryPreview],
      demo: 'table',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Reports',
        title: 'Three reports, one history',
        items: [
          {
            icon: 'layers',
            title: 'Cumulative flow',
            text: 'Bands per state over time; a widening band is a queue.',
          },
          {
            icon: 'clock',
            title: 'Cycle time',
            text: 'From start to done, with the slowest tenth highlighted.',
          },
          {
            icon: 'chart',
            title: 'Throughput',
            text: 'Finished issues per week against what came in.',
          },
        ],
      },
      {
        kind: 'table',
        eyebrow: 'Example',
        title: 'Where time went last cycle',
        lead: 'Synthetic sample data.',
        columns: ['State', 'Median time', 'Slowest 10 %'],
        rows: [
          ['Todo', '1.5 days', '6 days'],
          ['In progress', '2 days', '5 days'],
          ['In review', '3 days', '9 days'],
        ],
        note: 'All figures are fictional demonstration values.',
      },
      {
        kind: 'split',
        eyebrow: 'Snapshots',
        title: 'Keep a report as it looked on the day',
        text: 'Save a snapshot at the end of a cycle and compare it with the next one.',
        demo: 'cycles',
      },
      { kind: 'cards', title: 'Related', routes: ['/features/dashboards', '/features/cycles'] },
    ],
  }),
  feature({
    route: '/features/initiatives',
    label: 'Initiatives',
    summary: 'Goals with due dates that warn early when they slip.',
    title: 'Initiatives: goals that warn before they slip',
    description:
      'Group issues under a goal with a due date. Its health compares finished work with the time already used.',
    hero: {
      kicker: 'Initiatives',
      title: 'See which goals are slipping before their date',
      lead: 'An initiative collects the issues behind a goal. Its health is On track, At risk or Off track, computed from finished work against elapsed time.',
      actions: [tryPreview],
      demo: 'goals',
      art: 'trophy',
    },
    blocks: [
      {
        kind: 'table',
        eyebrow: 'Health',
        title: 'How the state is computed',
        columns: ['State', 'Rule'],
        rows: [
          ['On track', 'Done share at most 10 points behind the time used'],
          ['At risk', '10 to 25 points behind'],
          ['Off track', 'More than 25 points behind'],
        ],
      },
      {
        kind: 'grid',
        eyebrow: 'Planning',
        title: 'Goals across projects',
        items: [
          {
            icon: 'target',
            title: 'Many projects',
            text: 'One initiative can span several projects and teams.',
          },
          {
            icon: 'users',
            title: 'Owner',
            text: 'One person owns the goal and its weekly update.',
          },
          {
            icon: 'bot',
            title: 'Weekly note',
            text: 'An agent drafts the update from the week’s changes.',
          },
        ],
      },
      { kind: 'cards', title: 'Related', routes: ['/features/cycles', '/features/dashboards'] },
    ],
  }),
  feature({
    route: '/features/cycles',
    label: 'Cycles',
    summary: 'Sprints of any length; open work moves on automatically.',
    title: 'Cycles: sprint planning that closes itself',
    description:
      'Plan sprints of any length. Closing one moves open work to the next, and finished work stays where it was delivered.',
    hero: {
      kicker: 'Cycles',
      title: 'Close a sprint and start the next one in one step',
      lead: 'Open work moves into the next cycle. Finished work stays with the old one, so each cycle still shows what it delivered.',
      actions: [tryPreview],
      demo: 'cycles',
    },
    blocks: [
      {
        kind: 'steps',
        eyebrow: 'A cycle',
        title: 'Plan, run, close',
        steps: [
          { title: 'Plan', text: 'Drag issues from the backlog; capacity shows per person.' },
          { title: 'Run', text: 'Burn-up and scope changes are tracked as they happen.' },
          {
            title: 'Close',
            text: 'One confirmation closes the cycle and opens the next with the open work.',
          },
        ],
      },
      {
        kind: 'split',
        eyebrow: 'Board',
        title: 'The sprint board is just a view',
        text: 'Filter the board to the current cycle; nothing is copied into a separate tool.',
        demo: 'board',
        reverse: true,
      },
      { kind: 'cards', title: 'Related', routes: ['/features/reports', '/features/initiatives'] },
    ],
  }),
  feature({
    route: '/features/requests',
    label: 'Requests',
    summary: 'Requests from outside the team, sorted before you open them.',
    title: 'Requests and a client portal inside the tracker',
    description:
      'Take requests through a web form or a client portal. They arrive as issues, already sorted by a triage agent.',
    hero: {
      kicker: 'Requests',
      title: 'Requests from outside the team, sorted before you read them',
      lead: 'Clients and colleagues use a simple form. Each request becomes an issue, labelled and routed by a triage agent, and the sender can follow its status.',
      actions: [tryPreview],
      demo: 'ai-chat',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Intake',
        title: 'One queue for everything that comes in',
        items: [
          { icon: 'inbox', title: 'Web form', text: 'Fields you choose, no account needed.' },
          {
            icon: 'users',
            title: 'Client portal',
            text: 'Each client sees only their own requests.',
          },
          { icon: 'bot', title: 'Triage', text: 'An agent labels, prioritises and assigns.' },
          {
            icon: 'message',
            title: 'Replies',
            text: 'Comments marked public reach the sender.',
          },
        ],
      },
      {
        kind: 'split',
        eyebrow: 'Routing',
        title: 'Rules first, agents second',
        text: 'Simple rules route the obvious cases. The triage agent handles the rest and leaves a note why.',
        demo: 'workflows',
        reverse: true,
      },
      {
        kind: 'cards',
        title: 'Related',
        routes: ['/features/agents', '/features/dashboards', '/use-cases/help-desk'],
      },
    ],
  }),
];

export const featureHub: MarketingPage = {
  route: '/features',
  template: 'T-FEATURE-HUB',
  label: 'All features',
  summary: 'Everything the tracker does, on one page.',
  title: 'Features: a project tracker for teams and agents',
  description:
    'Views, docs, notes, dashboards, reports, goals, cycles, requests and agents in one self-hostable project tracker.',
  breadcrumb: [],
  hero: {
    kicker: 'Features',
    title: 'Everything a team and its agents need in one tracker',
    lead: 'Plan in cycles, write next to the work, watch goals and hand routine issues to agents. Each part below has its own page.',
    actions: [tryPreview, selfHost],
    demo: 'board',
    art: 'manage',
  },
  blocks: [
    {
      kind: 'cards',
      id: 'plan',
      eyebrow: 'Plan and track',
      title: 'Plan the work',
      routes: [
        '/features/views',
        '/features/cycles',
        '/features/initiatives',
        '/features/requests',
      ],
    },
    {
      kind: 'cards',
      id: 'write',
      eyebrow: 'Write and decide',
      title: 'Keep the context',
      routes: ['/features/docs', '/features/notes'],
    },
    {
      kind: 'cards',
      id: 'measure',
      eyebrow: 'Measure',
      title: 'See where it stands',
      routes: ['/features/dashboards', '/features/reports'],
    },
    {
      kind: 'cards',
      id: 'agents',
      eyebrow: 'Agents',
      title: 'Delegate the routine',
      routes: ['/features/agents', '/features/agents/analytics'],
    },
    {
      kind: 'faq',
      title: 'Common questions',
      items: [
        {
          q: 'Is this a real product?',
          a: 'No. Project Mirror is an independent reconstruction study. The pages describe a fictional tracker; the demos use synthetic data and run entirely in your browser.',
        },
        {
          q: 'Can I host it myself?',
          a: 'The self-hosted pages show how a deployment would look. The reconstruction publishes no installable software.',
        },
      ],
    },
  ],
};
