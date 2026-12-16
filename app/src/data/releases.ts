// Auftrag 019 – release dataset (P-023 changelog list, P-032 release detail, legal-row feed, homepage
// changelog section). One source for all four, so versions, dates and summaries never drift apart.
// Versions, people and changes are synthetic demonstration content written for this reconstruction.

export type ChangeKind = 'new' | 'improved' | 'fixed';

export interface Highlight {
  /** Anchor on the release page. */
  id: string;
  title: string;
  text: string;
  kind: ChangeKind;
}

export interface Release {
  version: string;
  /** URL segment: dots are replaced with dashes ([ANNAHME] avoids file-extension routing). */
  slug: string;
  /** Display date, e.g. "Dec 7, 2026". */
  date: string;
  /** ISO date for <time> and the feed. */
  iso: string;
  latest: boolean;
  contributors: readonly string[];
  extra: number;
  summary: string;
  highlights: readonly Highlight[];
  /** Smaller changes listed below the highlights. */
  notes: Readonly<Record<ChangeKind, readonly string[]>>;
}

const release = (input: Omit<Release, 'slug' | 'latest'>): Release => ({
  ...input,
  // Auftrag 020 (DL-091): observed path form with dots, e.g. /changelog/v0.9.0 (reference v1.15.0).
  slug: input.version,
  latest: false,
});

const list: Release[] = [
  release({
    version: 'v0.9.0',
    date: 'Dec 7, 2026',
    iso: '2026-12-07',
    contributors: ['RC', 'TW', 'AO', 'IV', 'NH'],
    extra: 0,
    summary:
      'Goal health, report snapshots, custom workspace logo, cycle summaries, bulk actions through the assistant connector.',
    highlights: [
      {
        id: 'goal-health',
        title: 'Goal health',
        text: 'Every goal now shows whether it is on pace, at risk or stalled. The reason is spelled out next to the label, so nobody has to guess what turned it amber.',
        kind: 'new',
      },
      {
        id: 'report-snapshots',
        title: 'Report snapshots',
        text: 'Freeze a report at the end of a cycle and keep it next to the live version. Snapshots are read-only and carry the date they were taken.',
        kind: 'new',
      },
      {
        id: 'workspace-logo',
        title: 'Your own workspace logo',
        text: 'Upload a mark for the workspace; it replaces the default in the sidebar, in exports and in shared links.',
        kind: 'new',
      },
      {
        id: 'cycle-summaries',
        title: 'Cycle summaries',
        text: 'When a cycle closes, a summary lists what shipped, what moved on and what was dropped, with links to each issue.',
        kind: 'improved',
      },
      {
        id: 'bulk-actions-connector',
        title: 'Bulk actions through the assistant connector',
        text: 'Assistants connected to the workspace can now move, label and assign many issues in one call, with a preview before anything changes.',
        kind: 'improved',
      },
    ],
    notes: {
      new: [
        'A 12- or 24-hour clock in personal preferences',
        'Archive a project from its settings',
      ],
      improved: ['Faster board loading on large projects', 'Clearer empty states in reports'],
      fixed: [
        'Mentions in long comments no longer lose their link',
        'The calendar remembers the week you left',
      ],
    },
  }),
  release({
    version: 'v0.8.0',
    date: 'Dec 2, 2026',
    iso: '2026-12-02',
    contributors: ['TW', 'AO', 'RC', 'NH', 'IV'],
    extra: 9,
    summary:
      'Team plans, request queue, workflow editor improvements, repository comments and attachments.',
    highlights: [
      {
        id: 'team-plans',
        title: 'Team plans',
        text: 'A workspace can now be split into teams with their own cycles, labels and defaults, while goals stay shared across the whole workspace.',
        kind: 'new',
      },
      {
        id: 'request-queue',
        title: 'Request queue',
        text: 'Requests from people outside the team land in one queue. Triage them into issues, merge duplicates or answer and close them.',
        kind: 'new',
      },
      {
        id: 'workflow-editor',
        title: 'Workflow editor improvements',
        text: 'States can be reordered by dragging, renamed in place and grouped into started, done and cancelled.',
        kind: 'improved',
      },
      {
        id: 'repository-comments',
        title: 'Repository comments and attachments',
        text: 'Comments and files from linked repositories appear on the issue they belong to, in the order they were written.',
        kind: 'improved',
      },
    ],
    notes: {
      new: ['Checklists that must be finished before an issue closes'],
      improved: ['One filter menu for every view', 'Only filled sections are shown on an issue'],
      fixed: ['Issue search finds words with accents', 'Pasted tables keep their columns'],
    },
  }),
  release({
    version: 'v0.7.0',
    date: 'Nov 24, 2026',
    iso: '2026-11-24',
    contributors: ['AO', 'IV', 'RC', 'TW', 'NH'],
    extra: 4,
    summary: 'Agents can run workflows, new documentation pages, scripted chat, saved filters.',
    highlights: [
      {
        id: 'agents-run-workflows',
        title: 'Agents run workflows',
        text: 'An agent can be the assignee of a workflow step. It works through the step, writes what it did and hands back to a person for review.',
        kind: 'new',
      },
      {
        id: 'documentation-pages',
        title: 'New documentation pages',
        text: 'Docs live next to the issues they describe, with headings, tables, code blocks and links that stay valid when issues move.',
        kind: 'new',
      },
      {
        id: 'saved-filters',
        title: 'Saved filters',
        text: 'Save a filter once and reuse it in every view. Shared filters show who made them and when they last changed.',
        kind: 'improved',
      },
    ],
    notes: {
      new: ['Scripted chat for repeatable questions'],
      improved: ['Keyboard shortcuts listed in every menu'],
      fixed: ['Due dates no longer shift across time zones'],
    },
  }),
  release({
    version: 'v0.6.0',
    date: 'Nov 19, 2026',
    iso: '2026-11-19',
    contributors: ['IV', 'NH', 'TW', 'AO', 'RC'],
    extra: 3,
    summary: 'Spreadsheet import, more audit events, colour themes, comment reactions.',
    highlights: [
      {
        id: 'spreadsheet-import',
        title: 'Spreadsheet import',
        text: 'Drop a CSV file, match its columns to fields and see a preview of every issue before anything is created.',
        kind: 'new',
      },
      {
        id: 'audit-events',
        title: 'More audit events',
        text: 'Role changes, exports and deleted projects are now part of the audit log, with the person and the time.',
        kind: 'improved',
      },
      {
        id: 'colour-themes',
        title: 'Colour themes',
        text: 'Light and dark follow the system by default and can be fixed per person.',
        kind: 'new',
      },
    ],
    notes: {
      new: ['Reactions on comments'],
      improved: ['Smaller page weight for the issue view'],
      fixed: ['Labels with emoji sort correctly'],
    },
  }),
  release({
    version: 'v0.5.0',
    date: 'Nov 10, 2026',
    iso: '2026-11-10',
    contributors: ['NH', 'RC', 'IV'],
    extra: 2,
    summary: 'Timeline view, dependencies between issues, calendar drag and drop.',
    highlights: [
      {
        id: 'timeline-view',
        title: 'Timeline view',
        text: 'Every project can be shown as a timeline. Bars follow start and due dates; dragging a bar changes both.',
        kind: 'new',
      },
      {
        id: 'dependencies',
        title: 'Dependencies between issues',
        text: 'Mark an issue as blocked by another. Blocked issues show the blocker on the board and on the timeline.',
        kind: 'new',
      },
    ],
    notes: {
      new: ['Drag issues between days in the calendar'],
      improved: ['Board columns scroll on their own'],
      fixed: ['Closing the last issue of a cycle no longer hides the cycle'],
    },
  }),
  release({
    version: 'v0.4.0',
    date: 'Oct 28, 2026',
    iso: '2026-10-28',
    contributors: ['RC', 'TW'],
    extra: 1,
    summary: 'Cycles, keyboard navigation and the first public preview.',
    highlights: [
      {
        id: 'cycles',
        title: 'Cycles',
        text: 'Plan work in cycles of one to four weeks. Unfinished issues move to the next cycle when one closes.',
        kind: 'new',
      },
      {
        id: 'keyboard-navigation',
        title: 'Keyboard navigation',
        text: 'Every list and board can be used with the keyboard alone; the shortcuts are shown in a help panel.',
        kind: 'new',
      },
    ],
    notes: {
      new: ['A public preview with sample data'],
      improved: ['Faster first load'],
      fixed: ['Long titles wrap instead of overflowing cards'],
    },
  }),
];

/** Newest first; the first entry is the latest release. */
export const releaseList: readonly Release[] = list.map((entry, index) => ({
  ...entry,
  latest: index === 0,
}));

/** Changes merged since the latest release (shown on the homepage and the changelog). */
export const nextRelease = {
  changes: 27,
  since: releaseList[0]?.version ?? '',
  groups: {
    new: [
      'Board filters remember the last view',
      'Calendar keyboard shortcuts',
      'Webhook signing',
      'Bulk label edits',
    ],
    improved: ['Faster import preview', 'Agent run retries', 'Dark-mode chart colours'],
    fixed: [
      'Links in exported reports keep their anchors',
      'The timeline no longer jumps after a drag',
    ],
  } satisfies Record<ChangeKind, readonly string[]>,
};

export const changeKindLabel: Record<ChangeKind, string> = {
  new: 'New',
  improved: 'Improved and faster',
  fixed: 'Fixed',
};

export const releaseRoute = (entry: Release) => `/changelog/${entry.slug}`;
