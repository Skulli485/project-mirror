// Auftrag 019 – agent integrations (P-021 list, P-034 integration detail). The services are generic,
// invented examples (no third-party brands); nothing connects to a real service, no key is stored.
// Tool counts are demonstration numbers.

export type IntegrationGroup = 'web' | 'workspace' | 'code' | 'social' | 'development';

export interface IntegrationTool {
  name: string;
  text: string;
  access: 'read' | 'write';
}

export interface Integration {
  slug: string;
  name: string;
  summary: string;
  group: IntegrationGroup;
  /** Short monogram for the tile (no brand logos). */
  mark: string;
  plan: 'Community' | 'Team';
  status: 'available' | 'in development';
  tools: readonly IntegrationTool[];
  useCases: readonly string[];
}

export const integrationGroups: readonly {
  id: IntegrationGroup;
  title: string;
  text: string;
}[] = [
  {
    id: 'web',
    title: 'Search and read the web',
    text: 'Research for a brief, a reply or a report.',
  },
  {
    id: 'workspace',
    title: 'Docs, tables, chats and mail',
    text: 'Where the team already writes things down.',
  },
  { id: 'code', title: 'Code', text: 'Reviews, issues and releases next to the plan.' },
  { id: 'social', title: 'Social media', text: 'Draft, schedule and answer posts.' },
  { id: 'development', title: 'In development', text: 'Planned integrations, not usable yet.' },
];

const read = (name: string, text: string): IntegrationTool => ({ name, text, access: 'read' });
const write = (name: string, text: string): IntegrationTool => ({ name, text, access: 'write' });

export const integrations: readonly Integration[] = [
  {
    slug: 'web-reader',
    name: 'Web reader',
    summary: 'Read a page as clean text, search the web and keep the sources with the answer.',
    group: 'web',
    mark: 'WR',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Read page', 'Fetch a page and return its main text without navigation or ads.'),
      read('Search', 'Search the web and return titles, links and short excerpts.'),
      read('Read links', 'Read several pages from a list of links in one call.'),
      read('Check a claim', 'Search for sources that support or contradict a statement.'),
    ],
    useCases: ['Collect sources for a brief', 'Summarise a page linked in an issue'],
  },
  {
    slug: 'document-reader',
    name: 'Document reader',
    summary: 'Read PDF and office documents from a link and return their text and tables.',
    group: 'web',
    mark: 'DR',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Read document', 'Return the text of a document, page by page.'),
      read('Read tables', 'Return the tables of a document as rows and columns.'),
    ],
    useCases: ['Pull figures from a report into an issue', 'Answer questions about a contract'],
  },
  {
    slug: 'team-chat',
    name: 'Team chat',
    summary: 'Read channels and threads, post updates and answer questions where the team talks.',
    group: 'workspace',
    mark: 'TC',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Read channel', 'Read the latest messages of a channel.'),
      read('Read thread', 'Read a thread with all replies.'),
      write('Post message', 'Post a message to a channel or a thread.'),
      write('React', 'Add a reaction to a message.'),
      read('Find message', 'Search messages by words, person or date.'),
      write('Create issue from message', 'Turn a message into an issue with a link back.'),
    ],
    useCases: ['Post the cycle summary', 'Turn a bug report in chat into an issue'],
  },
  {
    slug: 'mail-inbox',
    name: 'Mail inbox',
    summary: 'Search, read, sort and answer mail, and turn messages into requests.',
    group: 'workspace',
    mark: 'MI',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Search mail', 'Search messages by sender, subject or words.'),
      read('Read message', 'Read a message with its attachments listed.'),
      write('Draft reply', 'Write a reply as a draft for a person to send.'),
      write('Label message', 'Add or remove labels on a message.'),
      write('Create request', 'Turn a message into a request in the queue.'),
    ],
    useCases: ['Sort the support inbox each morning', 'Draft answers for common questions'],
  },
  {
    slug: 'wiki-pages',
    name: 'Wiki pages',
    summary: 'Search, read and update the team wiki, and link pages to the issues they describe.',
    group: 'workspace',
    mark: 'WP',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Search pages', 'Search the wiki by title and content.'),
      read('Read page', 'Read a page with its headings.'),
      write('Update page', 'Change a section of a page and keep the history.'),
      write('Create page', 'Create a page from a template.'),
    ],
    useCases: ['Keep the release checklist up to date', 'Answer questions from the handbook'],
  },
  {
    slug: 'spreadsheet-tables',
    name: 'Spreadsheet tables',
    summary: 'Read, add and update rows in shared tables without copying data by hand.',
    group: 'workspace',
    mark: 'ST',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Read rows', 'Read rows from a table, with filters.'),
      write('Add row', 'Add a row with the given values.'),
      write('Update row', 'Change values in an existing row.'),
      read('List tables', 'List the tables the key can reach.'),
    ],
    useCases: ['Copy finished issues into a reporting table', 'Check a budget before planning'],
  },
  {
    slug: 'git-hosting',
    name: 'Git hosting',
    summary:
      'Review and merge changes, comment on code and keep issues in sync with the repository.',
    group: 'code',
    mark: 'GH',
    plan: 'Community',
    status: 'available',
    tools: [
      read('Read change', 'Read a proposed change with its diff and discussion.'),
      write('Comment on change', 'Leave a review comment on a line or the whole change.'),
      write('Approve change', 'Approve a change after the checks pass.'),
      read('Read file', 'Read a file at a given branch.'),
      read('List checks', 'List the automated checks of a change and their result.'),
      write('Link issue', 'Link a change to the issue it resolves.'),
    ],
    useCases: ['First review pass on small changes', 'Move an issue when its change merges'],
  },
  {
    slug: 'build-pipeline',
    name: 'Build pipeline',
    summary: 'Read build results, restart failed jobs and report broken builds on the issue.',
    group: 'code',
    mark: 'BP',
    plan: 'Team',
    status: 'available',
    tools: [
      read('Read run', 'Read the steps and logs of a build run.'),
      write('Restart job', 'Restart a failed job once.'),
      write('Report failure', 'Comment on the linked issue with the failing step.'),
    ],
    useCases: ['Explain why a build failed', 'Restart flaky jobs and note it'],
  },
  {
    slug: 'social-posts',
    name: 'Social posts',
    summary:
      'Draft, schedule and answer posts on a social account, always with a person approving.',
    group: 'social',
    mark: 'SP',
    plan: 'Team',
    status: 'available',
    tools: [
      write('Draft post', 'Write a post as a draft for approval.'),
      write('Schedule post', 'Schedule an approved post.'),
      read('Read mentions', 'Read recent mentions and replies.'),
      write('Draft reply', 'Draft a reply to a mention for approval.'),
    ],
    useCases: ['Announce a release', 'Collect feedback from replies'],
  },
  {
    slug: 'calendar-sync',
    name: 'Calendar sync',
    summary: 'Show due dates and cycles in a shared calendar. In development, not usable yet.',
    group: 'development',
    mark: 'CS',
    plan: 'Community',
    status: 'in development',
    tools: [
      read('Read events', 'Read events in a date range.'),
      write('Create event', 'Create an event for a due date or cycle.'),
    ],
    useCases: ['See cycle ends next to meetings'],
  },
];

export const integrationRoute = (entry: Integration) => `/integrations/${entry.slug}`;

export const toolCount = integrations.reduce((sum, entry) => sum + entry.tools.length, 0);
