// Auftrag 019 – Priorität A: pricing variants of T-PRICING (P-002 /cloud, P-004 /self-hosted,
// P-026 /pro). The reference has no separate pricing overview; the Self-hosted page carries the
// tier overview (Community / Team / Pro) and links the two other variants. Every price and plan is
// synthetic demonstration content (DEMO_PRICING_NOTICE on each page); there is no sign-up,
// order or payment, and every call to action stays inside the local reconstruction.
import { DEMO_PRICING_NOTICE, tryPreview, type MarketingPage } from './page-model.ts';

const pricingCrumb = { label: 'Pricing', href: '/self-hosted' } as const;

export const pricingPages: readonly MarketingPage[] = [
  {
    route: '/self-hosted',
    template: 'T-PRICING',
    label: 'Self-hosted',
    summary: 'Run it on your own server: Community, Team and Pro tiers.',
    title: 'Self-hosted plans: Community, Team and Pro',
    description:
      'Run the tracker on your own server. Community is free; Team and Pro add more for one flat yearly price. Demonstration pricing.',
    breadcrumb: [],
    hero: {
      kicker: 'Self-hosted',
      title: 'Run the tracker on your own server',
      lead: 'Your data stays on hardware you control. Community covers a small team; Team and Pro add single sign-on, audit history and agent budgets for one flat price per year.',
      actions: [tryPreview, { label: 'Deploy guides', href: '/#deploy', variant: 'inverse' }],
      art: 'integrate',
      notice: DEMO_PRICING_NOTICE,
    },
    blocks: [
      {
        kind: 'plans',
        id: 'plans',
        eyebrow: 'Plans',
        title: 'One flat price, any number of people',
        lead: 'Synthetic example prices for the fictional product.',
        plans: [
          {
            name: 'Community',
            price: '€0',
            period: 'forever',
            summary: 'Everything a small team needs to plan and ship.',
            features: [
              'Unlimited issues and projects',
              'Board, table, timeline, calendar',
              'Docs and notes',
              'Two agents',
            ],
          },
          {
            name: 'Team',
            price: '€240',
            period: 'per year, whole team',
            summary: 'For teams that want sign-on and history.',
            features: ['Everything in Community', 'Single sign-on', 'Audit history', 'Ten agents'],
            highlight: true,
          },
          {
            name: 'Pro',
            price: '€480',
            period: 'per year, whole team',
            summary: 'For organisations with many projects and agents.',
            features: [
              'Everything in Team',
              'Agent budgets and analytics',
              'Client portal',
              'Unlimited agents',
            ],
          },
        ],
      },
      {
        kind: 'table',
        eyebrow: 'Compare tiers',
        title: 'What each tier includes',
        columns: ['', 'Community', 'Team', 'Pro'],
        rows: [
          ['Issues, projects, views', true, true, true],
          ['Docs and notes', true, true, true],
          ['Agents', '2', '10', 'Unlimited'],
          ['Single sign-on', false, true, true],
          ['Audit history', false, true, true],
          ['Agent budgets and analytics', false, false, true],
          ['Client portal', false, false, true],
        ],
        note: 'Demonstration content. The reconstruction sells nothing.',
      },
      {
        kind: 'cards',
        eyebrow: 'Other ways to run it',
        title: 'Hosted or the Teams plan',
        routes: ['/hosted', '/teams'],
      },
      {
        kind: 'faq',
        title: 'Questions about self-hosting',
        items: [
          {
            q: 'Can I download and install it?',
            a: 'No. Project Mirror is a reconstruction study and publishes no installable software. The deploy steps on these pages show how an installation would look.',
          },
          {
            q: 'Why a flat price instead of per seat?',
            a: 'In the fictional product, adding a colleague or an agent should never be a budget decision. The numbers are invented to illustrate that model.',
          },
        ],
      },
    ],
  },
  {
    route: '/hosted',
    template: 'T-PRICING',
    label: 'Hosted',
    summary: 'A managed instance, priced for the whole team instead of per seat.',
    title: 'Hosted plans priced for the whole team',
    description:
      'A managed instance of the tracker with flat monthly plans for the whole team. Synthetic demonstration pricing; no sign-up.',
    breadcrumb: [pricingCrumb],
    hero: {
      kicker: 'Hosted',
      title: 'A managed instance, one price for the whole team',
      lead: 'The same tracker without a server to look after: updates, backups and certificates are handled for you. Plans are flat per team, not per person.',
      actions: [
        tryPreview,
        { label: 'Self-host instead', href: '/self-hosted', variant: 'inverse' },
      ],
      demo: 'dashboards',
      notice: DEMO_PRICING_NOTICE,
    },
    blocks: [
      {
        kind: 'plans',
        id: 'plans',
        eyebrow: 'Plans',
        title: 'Pick a size, not a seat count',
        lead: 'Synthetic example prices for the fictional product.',
        plans: [
          {
            name: 'Start',
            price: '€0',
            period: 'per month',
            summary: 'Try it with a small team.',
            features: ['Up to 5 people', '1 agent', 'Community support'],
          },
          {
            name: 'Team',
            price: '€20',
            period: 'per month, flat',
            summary: 'For a team that ships every week.',
            features: ['Up to 25 people', '10 agents', 'Daily backups'],
            highlight: true,
          },
          {
            name: 'Business',
            price: '€60',
            period: 'per month, flat',
            summary: 'For several teams and their clients.',
            features: ['Unlimited people', 'Unlimited agents', 'Client portal', 'Single sign-on'],
          },
        ],
      },
      {
        kind: 'table',
        eyebrow: 'Example',
        title: 'Flat price against a per-seat price',
        lead: 'Illustrative arithmetic with invented numbers: a per-seat tool at €8 per person and month.',
        columns: ['Team size', 'Per seat (€8)', 'Hosted Team plan'],
        rows: [
          ['5 people', '€40 / month', '€20 / month'],
          ['10 people', '€80 / month', '€20 / month'],
          ['25 people', '€200 / month', '€20 / month'],
        ],
        note: 'Demonstration content; no real product or price is compared.',
      },
      {
        kind: 'grid',
        eyebrow: 'Included',
        title: 'What the managed instance takes care of',
        items: [
          { icon: 'refresh', title: 'Updates', text: 'New releases arrive without downtime.' },
          { icon: 'shield', title: 'Backups', text: 'Daily snapshots, kept for 30 days.' },
          { icon: 'lock', title: 'Certificates', text: 'HTTPS on your own subdomain.' },
          {
            icon: 'server',
            title: 'Export',
            text: 'Take your data to a self-hosted server any time.',
          },
        ],
      },
      { kind: 'cards', title: 'Related', routes: ['/self-hosted', '/teams'] },
    ],
  },
  {
    route: '/teams',
    template: 'T-PRICING',
    label: 'Teams plan',
    summary: 'What the Teams plan adds, including a managed instance.',
    title: 'Teams plan: everything for a growing team',
    description:
      'The Teams plan adds sign-on, audit history, agent budgets, a client portal and a managed instance. Demonstration pricing.',
    breadcrumb: [pricingCrumb],
    hero: {
      kicker: 'Teams plan',
      title: 'Ten people on a per-seat tool pay every month. Here the whole team pays once a year.',
      lead: 'The Teams plan bundles the extras a growing team asks for: sign-on, audit history, agent budgets and a client portal, self-hosted or as a managed instance.',
      actions: [
        tryPreview,
        { label: 'Compare tiers', href: '/self-hosted#plans', variant: 'inverse' },
      ],
      demo: 'roles',
      notice: DEMO_PRICING_NOTICE,
    },
    blocks: [
      {
        kind: 'tabs',
        eyebrow: 'What it adds',
        title: 'Six additions, one plan',
        tabs: [
          {
            label: 'Sign-on',
            title: 'Single sign-on',
            text: 'People sign in with the identity provider the organisation already uses.',
            points: ['Accounts created on first sign-in', 'Leavers lose access centrally'],
          },
          {
            label: 'Audit',
            title: 'Audit history',
            text: 'Every change to issues, roles and settings is recorded with who, when and what.',
          },
          {
            label: 'Budgets',
            title: 'Agent budgets',
            text: 'Monthly limits per agent and project; runs wait when a limit is reached.',
          },
          {
            label: 'Portal',
            title: 'Client portal',
            text: 'Each client sees and comments on their own project, nothing else.',
          },
          {
            label: 'Roles',
            title: 'Custom roles',
            text: 'Define your own sets of permissions for people and agents.',
          },
          {
            label: 'Support',
            title: 'Priority answers',
            text: 'In the fictional product, questions from Teams customers are answered first.',
          },
        ],
      },
      {
        kind: 'split',
        id: 'managed-instance',
        eyebrow: 'Managed instance',
        title: 'Let someone else run the server',
        text: 'Teams customers can choose a managed instance: created in about five minutes, updated with one click, backed up daily. The data can move to your own server at any time.',
        points: [
          'About 5 minutes to a running instance',
          'Updates in one click',
          'Your own subdomain with HTTPS',
        ],
        demo: 'schedules',
      },
      {
        kind: 'plans',
        eyebrow: 'Price',
        title: 'One yearly price',
        lead: 'Synthetic example prices for the fictional product.',
        plans: [
          {
            name: 'Teams, self-hosted',
            price: '€240',
            period: 'per year, whole team',
            summary: 'On your own server.',
            features: ['All six additions', 'Unlimited people'],
          },
          {
            name: 'Teams, managed',
            price: '€360',
            period: 'per year, whole team',
            summary: 'On a managed instance.',
            features: ['All six additions', 'Updates and backups included'],
            highlight: true,
          },
        ],
      },
      { kind: 'cards', title: 'Related', routes: ['/self-hosted', '/hosted'] },
    ],
  },
];
