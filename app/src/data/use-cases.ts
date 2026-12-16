// Auftrag 019 – Priorität C: use-case pages (T-USECASE, P-025, P-027) and the referral page
// (T-REFERRAL, P-024). Synthetic copy. Costs are illustrative demo numbers; the referral page
// describes the mechanism only – there is no programme, link, credit or terms in this
// reconstruction, and no legal terms are invented.
import { DEMO_PRICING_NOTICE, tryPreview, type MarketingPage } from './page-model.ts';

export const useCasePages: readonly MarketingPage[] = [
  {
    route: '/use-cases/help-desk',
    template: 'T-USECASE',
    title: 'Help desk with agents that take the first pass',
    description:
      'Run an internal or customer help desk where agents ask for missing details, suggest a fix and hand over to a person. Self-hosted, no fee per technician (demo).',
    label: 'Help desk',
    summary: 'Agents take the first pass on tickets; people make the calls.',
    breadcrumb: [],
    hero: {
      kicker: 'Use case',
      title: 'A help desk where agents take the first pass',
      lead: 'Tickets arrive in one queue. An agent asks for what is missing, suggests a fix and hands the ticket to a person when it needs one.',
      actions: [
        tryPreview,
        { label: 'See the template', href: '/templates/help-desk', variant: 'inverse' },
      ],
      demo: 'delegation',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'The agent',
        title: 'The help desk agent asks for what is missing',
        items: [
          {
            icon: 'message',
            title: 'Asks in the ticket',
            text: 'Missing device, screenshot or error message? The agent asks once, in the ticket, before anyone picks it up.',
          },
          {
            icon: 'users',
            title: 'Hands the fix to a person',
            text: 'Access changes and anything risky go to a person with a summary of what the agent found.',
          },
          {
            icon: 'key',
            title: 'Runs on your AI key',
            text: 'The agent uses the model provider you choose; the key stays on your server.',
          },
        ],
      },
      {
        kind: 'split',
        eyebrow: 'Self-service',
        title: 'Two ways to file a ticket',
        text: 'People file tickets from a simple request page or by mail. Both land in the same queue with the same fields.',
        points: [
          'Request page with ticket types',
          'Mail inbox turned into requests',
          'Status updates sent back',
        ],
        demo: 'mentions',
      },
      {
        kind: 'table',
        eyebrow: 'Costs (demo numbers)',
        title: 'No fee per technician',
        lead: 'Illustrative yearly cost for a desk with five technicians.',
        columns: ['', 'Per-seat help desk', 'Project Mirror (demo)'],
        rows: [
          ['Five technicians', '5 × synthetic seat price', 'Included'],
          ['Agents', 'Extra add-on', 'Included'],
          ['Single sign-on', 'Higher tier', 'Included'],
        ],
        note: DEMO_PRICING_NOTICE,
      },
      {
        kind: 'cards',
        eyebrow: 'Start here',
        title: 'Related pages',
        routes: ['/templates/help-desk', '/features/requests', '/integrations/mail-inbox'],
      },
      {
        kind: 'faq',
        title: 'Help desk questions',
        items: [
          {
            q: 'Can an agent close tickets on its own?',
            a: 'Only if you allow it for a ticket type. By default it hands back to a person.',
          },
          {
            q: 'Can we move tickets in from another tool?',
            a: 'Yes, through the spreadsheet import with a preview before anything is created.',
          },
        ],
      },
    ],
  },
  {
    route: '/use-cases/open-source-maintainers',
    template: 'T-USECASE',
    title: 'Issue tracking for open-source maintainers',
    description:
      'Keep incoming issues, contributions and releases of an open project in one calm overview, with agents that triage and label. Synthetic demonstration page.',
    label: 'Open-source maintainers',
    summary: 'Incoming issues, contributions and releases of an open project in one view.',
    breadcrumb: [],
    hero: {
      kicker: 'Use case',
      title: 'Issue tracking for open-source maintainers',
      lead: 'Triage what comes in, plan the next release and keep contributors in the loop, without living in notification mail.',
      actions: [
        tryPreview,
        {
          label: 'See the template',
          href: '/templates/open-source-maintainers',
          variant: 'inverse',
        },
      ],
      demo: 'board',
    },
    blocks: [
      {
        kind: 'grid',
        eyebrow: 'Triage',
        title: 'Calm triage for a busy repository',
        items: [
          {
            icon: 'inbox',
            title: 'One incoming queue',
            text: 'New issues and requests from the repository land in one place, newest first.',
          },
          {
            icon: 'bot',
            title: 'Agents label and ask',
            text: 'An agent suggests labels, asks for reproduction steps and links duplicates.',
          },
          {
            icon: 'flag',
            title: 'Release goals',
            text: 'Group accepted issues into the next release and see what is left.',
          },
        ],
      },
      {
        kind: 'steps',
        eyebrow: 'A release',
        title: 'From incoming issue to release notes',
        steps: [
          { title: 'Incoming', text: 'Triage new issues once a day.' },
          { title: 'Accepted', text: 'Plan accepted issues into the next release.' },
          { title: 'Released', text: 'Write the release notes from the finished issues.' },
        ],
      },
      {
        kind: 'cards',
        eyebrow: 'Start here',
        title: 'Related pages',
        routes: ['/templates/open-source-maintainers', '/integrations/git-hosting', '/changelog'],
      },
      {
        kind: 'faq',
        title: 'Maintainer questions',
        items: [
          {
            q: 'Does it replace the repository issue tracker?',
            a: 'It can sit next to it: issues stay in sync, planning happens here.',
          },
          {
            q: 'Is it free for open projects?',
            a: 'Plans on these pages are synthetic; there is nothing to buy in this reconstruction.',
          },
        ],
      },
    ],
  },
];

export const referralPage: MarketingPage = {
  route: '/referrals',
  template: 'T-REFERRAL',
  title: 'Referral program (demonstration)',
  description:
    'How a referral program for a planning tool could work: share a link, a team buys, you get credit. Demonstration only – no programme, link, credit or terms exist.',
  label: 'Referral program',
  summary: 'How a referral program would work. Demonstration only, not available.',
  breadcrumb: [],
  hero: {
    kicker: 'Referral program',
    title: 'Invite teams, share the credit',
    lead: 'A referral program usually works in three steps: you share a link, a team buys, and part of what they pay comes back to you as credit.',
    actions: [],
    art: 'trophy',
    notice:
      'Not available: Project Mirror has no referral programme. There is no link to get, no credit and no payout. The page only shows the structure of the reference page.',
  },
  blocks: [
    {
      kind: 'steps',
      eyebrow: 'How it would work',
      title: 'Three steps',
      steps: [
        { title: 'Share your link', text: 'A personal link that marks teams you invited.' },
        { title: 'They buy', text: 'A team that buys a plan through the link counts as yours.' },
        {
          title: 'You get credit',
          text: 'A share of each payment is added to your account as credit.',
        },
      ],
      note: 'Illustration only. No percentages, periods or conditions are offered here.',
    },
    {
      kind: 'split',
      eyebrow: 'Terms',
      title: 'Why there are no terms on this page',
      text: 'The reference page lists binding programme terms. Writing such terms for a programme that does not exist would invent a legal relationship, so this reconstruction leaves them out on purpose.',
      points: ['No sign-up', 'No personal link', 'No tracking of invitations'],
    },
  ],
};
