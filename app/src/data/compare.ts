// Auftrag 019 – Priorität A: comparison pages (T-COMPARE, P-016…P-019). The reference compares
// itself with named third-party products; the reconstruction keeps the page structure (hero,
// comparison table, "what changes" sections, migration steps, FAQ) but compares against neutral
// ways of working, so no third-party brand or claim is reproduced (ADR-009). P-039 (an
// end-of-life explainer) has no navigation target and is not built.
import { tryPreview, type Block, type DemoId, type MarketingPage } from './page-model.ts';

interface CompareInput {
  slug: string;
  label: string;
  audience: string;
  summary: string;
  title: string;
  description: string;
  heroTitle: string;
  lead: string;
  demo: DemoId;
  rows: readonly (readonly [string, string | boolean, string | boolean])[];
  changes: readonly {
    title: string;
    text: string;
    icon: 'refresh' | 'users' | 'bot' | 'target' | 'clock' | 'layers' | 'message' | 'file';
  }[];
  importNote: string;
  faq: readonly { q: string; a: string }[];
}

const migrate = (note: string): Block => ({
  kind: 'steps',
  eyebrow: 'Moving over',
  title: 'Move in an afternoon',
  steps: [
    { title: 'Export', text: note },
    { title: 'Map', text: 'Match old columns or states to issue fields and workflow states.' },
    { title: 'Invite', text: 'Add the team and the agents; nobody pays per seat.' },
  ],
});

function compare(input: CompareInput): MarketingPage {
  return {
    route: `/compare/${input.slug}`,
    template: 'T-COMPARE',
    label: input.label,
    summary: input.summary,
    title: input.title,
    description: input.description,
    breadcrumb: [],
    hero: {
      kicker: `Compare · ${input.audience}`,
      title: input.heroTitle,
      lead: input.lead,
      actions: [tryPreview, { label: 'See all features', href: '/features', variant: 'inverse' }],
      demo: input.demo,
    },
    blocks: [
      {
        kind: 'table',
        eyebrow: 'Side by side',
        title: `${input.label} or a project tracker`,
        columns: ['', input.label, 'Project Mirror'],
        rows: input.rows,
        note: 'Comparison of ways of working, not of a specific product.',
      },
      {
        kind: 'grid',
        eyebrow: 'What changes',
        title: 'What gets easier after the switch',
        items: input.changes,
      },
      migrate(input.importNote),
      { kind: 'faq', title: 'Questions', items: input.faq },
    ],
  };
}

export const comparePages: readonly MarketingPage[] = [
  compare({
    slug: 'spreadsheets',
    label: 'Spreadsheets',
    audience: 'small teams',
    summary: 'For small teams whose task list has outgrown a spreadsheet.',
    title: 'A project tracker for teams that outgrew spreadsheets',
    description:
      'When the task sheet has too many tabs: issues with owners, states and history, board and table views, and agents for the routine.',
    heroTitle: 'Your task sheet has outgrown its tabs',
    lead: 'Spreadsheets are a great start. Once five people edit the same rows, nobody knows which status is current. A tracker keeps one history per task and still gives you a table.',
    demo: 'table',
    rows: [
      ['Owner and state per task', 'by convention', true],
      ['History of every change', false, true],
      ['Board, timeline and calendar', 'manual', true],
      ['Comments on a task', 'in cell notes', true],
      ['Agents for routine updates', false, true],
      ['Works offline in a file', true, false],
    ],
    changes: [
      {
        icon: 'clock',
        title: 'Always current',
        text: 'One state per issue, changed in one place.',
      },
      { icon: 'users', title: 'Clear owners', text: 'Every issue has exactly one owner.' },
      {
        icon: 'layers',
        title: 'Still a table',
        text: 'The table view sorts and edits like a sheet.',
      },
    ],
    importNote: 'Save the sheet as CSV; each row becomes an issue.',
    faq: [
      {
        q: 'Can we keep using a table?',
        a: 'Yes. The table view is one of four views over the same issues.',
      },
    ],
  }),
  compare({
    slug: 'sticky-notes',
    label: 'Sticky notes',
    audience: 'workshops',
    summary: 'For teams whose plans live on a wall of sticky notes.',
    title: 'From a wall of sticky notes to tracked work',
    description:
      'Keep the sticky-note workshop, lose the photo of the wall: notes boards that turn ideas into issues with owners and dates.',
    heroTitle: 'Keep the workshop, lose the photo of the wall',
    lead: 'Sticky notes are fast for thinking together. They are slow for following up. Notes boards keep the first part and turn the good ideas into issues.',
    demo: 'board',
    rows: [
      ['Fast brainstorming', true, true],
      ['Remote participants', 'with a camera', true],
      ['Turn an idea into a task', 'retype it', true],
      ['Owner and due date', false, true],
      ['Survives the cleaning crew', false, true],
    ],
    changes: [
      { icon: 'refresh', title: 'No retyping', text: 'A note becomes an issue in one step.' },
      {
        icon: 'users',
        title: 'Everyone joins',
        text: 'Remote and in-room people use the same board.',
      },
      {
        icon: 'target',
        title: 'Follow-up',
        text: 'Converted notes link to the issues they became.',
      },
    ],
    importNote: 'Start a notes board; paste a list and each line becomes a note.',
    faq: [
      {
        q: 'Is there a whiteboard?',
        a: 'Notes boards are a canvas of sticky notes with groups, colours and a timer, not a drawing tool.',
      },
    ],
  }),
  compare({
    slug: 'email-threads',
    label: 'Email threads',
    audience: 'studios',
    summary: 'For studios that run client work through long email threads.',
    title: 'Client work out of the inbox and into a tracker',
    description:
      'Studios and agencies: move client requests from long email threads into a client portal with clear status, owners and Friday reports.',
    heroTitle: 'Client work deserves more than a reply-all thread',
    lead: 'In an inbox every request is a thread and every status is a guess. A client portal gives each client one place to ask, and your team one queue to work from.',
    demo: 'ai-chat',
    rows: [
      ['One place per client', 'folders and filters', true],
      ['Status the client can see', false, true],
      ['Attachments next to the task', 'in old replies', true],
      ['Weekly report', 'written by hand', 'drafted by an agent'],
      ['Works with any client', true, true],
    ],
    changes: [
      {
        icon: 'message',
        title: 'Fewer threads',
        text: 'Requests arrive as issues with a public comment trail.',
      },
      { icon: 'users', title: 'Client portal', text: 'Each client sees only their own project.' },
      { icon: 'bot', title: 'Friday report', text: 'An agent drafts it from the week’s changes.' },
    ],
    importNote: 'Forward open requests to the project inbox; each becomes an issue.',
    faq: [
      {
        q: 'Do clients need an account?',
        a: 'In the fictional product, clients sign in to the portal with a link. The reconstruction has no accounts.',
      },
    ],
  }),
  compare({
    slug: 'chat-channels',
    label: 'Chat channels',
    audience: 'open projects',
    summary: 'For open projects whose decisions disappear in chat channels.',
    title: 'Decisions out of chat channels and into issues',
    description:
      'Open projects and communities: keep chatting, but turn decisions and bug reports from chat channels into issues that do not scroll away.',
    heroTitle: 'Chat is where ideas start. Issues are where they finish.',
    lead: 'Channels move fast and forget fast. When a decision or a bug report scrolls out of view, it is gone. Issues keep the decision, the owner and the follow-up.',
    demo: 'mentions',
    rows: [
      ['Quick discussion', true, 'comments'],
      ['Decision on record', 'pinned, maybe', true],
      ['Who is working on it', false, true],
      ['Public roadmap', false, true],
      ['Contributors without accounts', true, 'via request form'],
    ],
    changes: [
      {
        icon: 'file',
        title: 'Decisions stay',
        text: 'Write the decision in the issue or a linked doc.',
      },
      {
        icon: 'target',
        title: 'Visible roadmap',
        text: 'Initiatives show what is planned and what slipped.',
      },
      {
        icon: 'users',
        title: 'Contributors',
        text: 'Outside reports arrive through a request form.',
      },
    ],
    importNote: 'Copy a thread link into a new issue; the summary becomes its description.',
    faq: [
      {
        q: 'Should we stop using chat?',
        a: 'No. Chat stays the place to talk. The tracker is the place to decide and follow up.',
      },
    ],
  }),
];
