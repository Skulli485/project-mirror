// Auftrag 019 – central, typed route table for every public navigation target of the homepage.
// The 55 former `#planned-…` targets (Bericht 018 §7.2) keep their ids. Each target records the
// reference path (PAGE_INVENTORY / raw link census, no domain), the local route, page type,
// template, status, requirements and whether navigation is internal. Header, footer and homepage
// sections read their links from here, so a target becomes a real link only once a page exists.
// Nothing is invented: targets that lead to external services or to the reference's login area
// stay unavailable and are rendered as labelled text, never as links (DL-080 pattern).

/** How a target resolves. 55 targets ≠ 55 pages: aliases and anchors reuse existing pages. */
export type TargetKind =
  /** One page of its own (hub, list, text page, feed). */
  | 'page'
  /** A page generated from a shared template and typed data (feature, pricing plan, …). */
  | 'variant'
  /** Same route as another target; no extra page. */
  | 'alias'
  /** In-page anchor on an existing page. */
  | 'anchor'
  /** External service in the reference (profiles, review platform, repository). */
  | 'external'
  /** Login-only product area in the reference (NOT PUBLIC). */
  | 'protected';

export type TemplateId =
  | 'T-HOME'
  | 'T-FEATURE-HUB'
  | 'T-FEATURE'
  | 'T-PRICING'
  | 'T-COMPARE'
  | 'T-USECASE'
  | 'T-DEPLOY'
  | 'T-LIST'
  | 'T-DETAIL'
  | 'T-TEXT'
  | 'T-REFERRAL'
  | 'T-FEED'
  | 'T-FORM'
  | 'T-AUTH';

export type TargetStatus =
  /** Route exists in the build and is linked. */
  | 'implemented'
  /** Not offered by this reconstruction; shown as labelled text, not as a link. */
  | 'not-available';

export type Priority = 'A' | 'B' | 'C' | '-';

export interface NavTarget {
  /** Former placeholder id (`#planned-<id>`). */
  id: string;
  label: string;
  /** Where the target appears on the homepage. */
  sources: readonly string[];
  /** Path on the reference site (PAGE_INVENTORY, raw/explore.json links), without the domain. */
  referencePath: string | null;
  /** Local href, or null when the target is not available. */
  route: string | null;
  kind: TargetKind;
  template: TemplateId | null;
  status: TargetStatus;
  priority: Priority;
  requirements: readonly string[];
  navigation: 'internal' | 'external' | 'none';
  note?: string;
}

type Entry = Omit<NavTarget, 'status' | 'navigation'> & { navigation?: NavTarget['navigation'] };

function target(entry: Entry): NavTarget {
  const available = entry.route !== null;
  return {
    ...entry,
    status: available ? 'implemented' : 'not-available',
    navigation: entry.navigation ?? (available ? 'internal' : 'none'),
  };
}

const FEATURE = ['REQ-PG-02'] as const;
const PRICING = ['REQ-PG-01'] as const;
const DEPLOY = ['REQ-PG-03'] as const;
const COMPARE = ['REQ-PG-05'] as const;
const USECASE = ['REQ-PG-06'] as const;
const CHANGELOG = ['REQ-PG-07'] as const;
const COLLECTIONS = ['REQ-PG-08'] as const;
const BLOG = ['REQ-PG-09'] as const;
const TEXT = ['REQ-PG-10'] as const;

export const navTargets: readonly NavTarget[] = [
  // ---- Header: Features flyout (own labels; each maps to a feature page) ----
  target({
    id: 'calm-planning',
    label: 'Calm planning',
    sources: ['header', 'mobile-nav'],
    referencePath: '/features/cycles',
    route: '/features/cycles',
    kind: 'alias',
    template: 'T-FEATURE',
    priority: 'A',
    requirements: FEATURE,
    note: 'Own flyout label for sprint planning; same page as product-cycles.',
  }),
  target({
    id: 'shared-context',
    label: 'Shared context',
    sources: ['header', 'mobile-nav'],
    referencePath: '/features/docs',
    route: '/features/docs',
    kind: 'alias',
    template: 'T-FEATURE',
    priority: 'A',
    requirements: FEATURE,
    note: 'Own flyout label for docs next to the work; same page as product-docs.',
  }),
  target({
    id: 'agent-handoffs',
    label: 'Agent handoffs',
    sources: ['header', 'mobile-nav'],
    referencePath: '/features/ai-agents',
    route: '/features/agents',
    kind: 'alias',
    template: 'T-FEATURE',
    priority: 'A',
    requirements: FEATURE,
    note: 'Same page as product-agents.',
  }),
  // ---- Header: Compare flyout (audience labels → neutral comparison pages) ----
  target({
    id: 'for-small-teams',
    label: 'For small teams',
    sources: ['header', 'mobile-nav'],
    referencePath: '/linear-alternative',
    route: '/compare/spreadsheets',
    kind: 'alias',
    template: 'T-COMPARE',
    priority: 'A',
    requirements: COMPARE,
    note: 'Reference compares against named products; the reconstruction compares against neutral ways of working (no third-party brands). Same page as compare-spreadsheets.',
  }),
  target({
    id: 'for-studios',
    label: 'For studios',
    sources: ['header', 'mobile-nav'],
    referencePath: '/asana-alternative',
    route: '/compare/email-threads',
    kind: 'alias',
    template: 'T-COMPARE',
    priority: 'A',
    requirements: COMPARE,
    note: 'Same page as compare-email-threads.',
  }),
  target({
    id: 'for-open-projects',
    label: 'For open projects',
    sources: ['header', 'mobile-nav'],
    referencePath: '/plane-alternative',
    route: '/compare/chat-channels',
    kind: 'alias',
    template: 'T-COMPARE',
    priority: 'A',
    requirements: COMPARE,
    note: 'Same page as compare-chat-channels.',
  }),
  // ---- Header: Resources flyout ----
  target({
    id: 'build-notes',
    label: 'Build notes',
    sources: ['header', 'mobile-nav'],
    referencePath: '/blog/category/tutorials',
    route: '/blog/category/build-notes',
    kind: 'variant',
    template: 'T-LIST',
    priority: 'B',
    requirements: BLOG,
    note: 'Blog category page (category filter of the blog list).',
  }),
  target({
    id: 'design-decisions',
    label: 'Design decisions',
    sources: ['header', 'mobile-nav'],
    referencePath: '/blog/category/tutorials',
    route: '/blog/category/design-decisions',
    kind: 'variant',
    template: 'T-LIST',
    priority: 'B',
    requirements: BLOG,
    note: 'Blog category page.',
  }),
  target({
    id: 'release-journal',
    label: 'Release journal',
    sources: ['header', 'mobile-nav'],
    referencePath: '/changelog',
    route: '/changelog',
    kind: 'alias',
    template: 'T-LIST',
    priority: 'B',
    requirements: CHANGELOG,
    note: 'Same page as resources-changelog.',
  }),
  // ---- Header: plain links ----
  target({
    id: 'self-hosted',
    label: 'Self-hosted',
    sources: ['header', 'mobile-nav', 'footer-cta'],
    referencePath: '/self-hosted',
    route: '/self-hosted',
    kind: 'variant',
    template: 'T-PRICING',
    priority: 'A',
    requirements: [...PRICING, ...DEPLOY],
  }),
  target({
    id: 'updates',
    label: 'Updates',
    sources: ['header', 'mobile-nav'],
    referencePath: '/changelog',
    route: '/changelog',
    kind: 'alias',
    template: 'T-LIST',
    priority: 'B',
    requirements: CHANGELOG,
    note: 'Reference header links a media page here (/videos, T-MEDIA, REQ-PG-04); the own label "Updates" points to the changelog. T-MEDIA is not built.',
  }),
  // ---- Footer: Product ----
  ...(
    [
      ['agents', 'Agents', '/features/ai-agents', '/features/agents'],
      [
        'agent-analytics',
        'Agent analytics',
        '/features/ai-agents/analytics',
        '/features/agents/analytics',
      ],
      ['views', 'Views', '/features/views', '/features/views'],
      ['docs', 'Docs', '/features/docs', '/features/docs'],
      ['notes', 'Notes', '/features/notes', '/features/notes'],
      ['dashboards', 'Dashboards', '/features/dashboards', '/features/dashboards'],
      ['reports', 'Reports', '/features/reports', '/features/reports'],
      ['initiatives', 'Initiatives', '/features/initiatives', '/features/initiatives'],
      ['cycles', 'Cycles', '/features/cycles', '/features/cycles'],
      ['requests', 'Requests', '/features/requests', '/features/requests'],
    ] as const
  ).map(([slug, label, referencePath, route]) =>
    target({
      id: `product-${slug}`,
      label,
      sources: ['footer'],
      referencePath,
      route,
      kind: 'variant',
      template: 'T-FEATURE',
      priority: 'A',
      requirements: FEATURE,
    }),
  ),
  target({
    id: 'product-all-features',
    label: 'All features',
    sources: ['footer'],
    referencePath: '/features',
    route: '/features',
    kind: 'page',
    template: 'T-FEATURE-HUB',
    priority: 'A',
    requirements: FEATURE,
  }),
  // ---- Footer: Pricing ----
  target({
    id: 'pricing-hosted',
    label: 'Hosted',
    sources: ['footer'],
    referencePath: '/cloud',
    route: '/hosted',
    kind: 'variant',
    template: 'T-PRICING',
    priority: 'A',
    requirements: PRICING,
  }),
  target({
    id: 'pricing-self-hosted',
    label: 'Self-hosted',
    sources: ['footer'],
    referencePath: '/self-hosted',
    route: '/self-hosted',
    kind: 'alias',
    template: 'T-PRICING',
    priority: 'A',
    requirements: PRICING,
    note: 'Same page as self-hosted.',
  }),
  target({
    id: 'pricing-teams',
    label: 'Teams',
    sources: ['footer'],
    referencePath: '/pro',
    route: '/teams',
    kind: 'variant',
    template: 'T-PRICING',
    priority: 'A',
    requirements: PRICING,
  }),
  target({
    id: 'pricing-account',
    label: 'Account',
    sources: ['footer'],
    referencePath: '/account/cloud',
    route: null,
    kind: 'protected',
    template: 'T-AUTH',
    priority: '-',
    requirements: ['REQ-PG-13'],
    note: 'Reference redirects to a login page (NOT PUBLIC, NA-001). No accounts exist in the reconstruction; no login form is imitated.',
  }),
  // ---- Footer: Compare ----
  ...(
    [
      ['spreadsheets', 'Spreadsheets', '/linear-alternative'],
      ['sticky-notes', 'Sticky notes', '/plane-alternative'],
      ['email-threads', 'Email threads', '/asana-alternative'],
      ['chat-channels', 'Chat channels', '/jira-alternative'],
    ] as const
  ).map(([slug, label, referencePath]) =>
    target({
      id: `compare-${slug}`,
      label,
      sources: ['footer'],
      referencePath,
      route: `/compare/${slug}`,
      kind: 'variant',
      template: 'T-COMPARE',
      priority: 'A',
      requirements: COMPARE,
      note: 'Template P-016…P-019; neutral category instead of a third-party product.',
    }),
  ),
  // ---- Footer: Deploy (also the homepage deploy list) ----
  target({
    id: 'deploy-self-hosting',
    label: 'Self-hosting',
    sources: ['footer'],
    referencePath: '/#open-source',
    route: '/#deploy',
    kind: 'anchor',
    template: 'T-HOME',
    priority: 'C',
    requirements: ['REQ-SEC-10'],
    note: 'Reference footer links the homepage deploy section, not a page.',
  }),
  target({
    id: 'deploy-managed-instance',
    label: 'Managed instance',
    sources: ['section:deploy'],
    referencePath: '/pro#fast-deploy',
    route: '/teams#managed-instance',
    kind: 'anchor',
    template: 'T-PRICING',
    priority: 'C',
    requirements: [...PRICING, ...DEPLOY],
    note: 'Anchor on the Teams plan page, as in the reference.',
  }),
  ...(
    [
      ['one-click-platform', 'One-click platform', '/deploy/railway'],
      ['container-compose', 'Container compose', '/deploy/docker'],
      ['self-hosted-paas', 'Self-hosted PaaS', '/deploy/coolify'],
      ['kubernetes', 'Kubernetes', '/deploy/kubernetes'],
    ] as const
  ).map(([slug, label, referencePath]) =>
    target({
      id: `deploy-${slug}`,
      label,
      sources: ['footer', 'section:deploy'],
      referencePath,
      route: `/deploy/${slug}`,
      kind: 'variant',
      template: 'T-DEPLOY',
      priority: 'C',
      requirements: DEPLOY,
    }),
  ),
  // ---- Footer: Resources ----
  target({
    id: 'resources-changelog',
    label: 'Changelog',
    sources: ['footer'],
    referencePath: '/changelog',
    route: '/changelog',
    kind: 'page',
    template: 'T-LIST',
    priority: 'B',
    requirements: CHANGELOG,
  }),
  target({
    id: 'resources-blog',
    label: 'Blog',
    sources: ['footer'],
    referencePath: '/blog',
    route: '/blog',
    kind: 'page',
    template: 'T-LIST',
    priority: 'B',
    requirements: BLOG,
  }),
  target({
    id: 'resources-templates',
    label: 'Templates',
    sources: ['footer'],
    referencePath: '/templates',
    route: '/templates',
    kind: 'page',
    template: 'T-LIST',
    priority: 'B',
    requirements: COLLECTIONS,
  }),
  target({
    id: 'resources-integrations',
    label: 'Integrations',
    sources: ['footer'],
    referencePath: '/integrations',
    route: '/integrations',
    kind: 'page',
    template: 'T-LIST',
    priority: 'B',
    requirements: COLLECTIONS,
  }),
  target({
    id: 'resources-referral-program',
    label: 'Referral program',
    sources: ['footer'],
    referencePath: '/referrals',
    route: '/referrals',
    kind: 'page',
    template: 'T-REFERRAL',
    priority: 'C',
    requirements: ['REQ-PG-14'],
  }),
  target({
    id: 'resources-help-desk',
    label: 'Help desk',
    sources: ['footer'],
    referencePath: '/use-cases/it-help-desk',
    route: '/use-cases/help-desk',
    kind: 'variant',
    template: 'T-USECASE',
    priority: 'C',
    requirements: USECASE,
  }),
  target({
    id: 'resources-open-source-maintainers',
    label: 'Open-source maintainers',
    sources: ['footer'],
    referencePath: '/use-cases/open-source-maintainers',
    route: '/use-cases/open-source-maintainers',
    kind: 'variant',
    template: 'T-USECASE',
    priority: 'C',
    requirements: USECASE,
  }),
  target({
    id: 'resources-telemetry',
    label: 'Telemetry',
    sources: ['footer'],
    referencePath: '/telemetry',
    route: '/telemetry',
    kind: 'page',
    template: 'T-TEXT',
    priority: 'A',
    requirements: TEXT,
  }),
  target({
    id: 'resources-issue-tracker',
    label: 'Issue tracker',
    sources: ['footer'],
    referencePath: 'external: public repository issues',
    route: null,
    kind: 'external',
    template: null,
    priority: '-',
    requirements: [],
    note: 'Reference links the issue list of its public repository. Project Mirror has no public repository; no destination is invented.',
  }),
  // ---- Footer: legal row ----
  target({
    id: 'privacy',
    label: 'Privacy',
    sources: ['footer-legal'],
    referencePath: '/privacy',
    route: '/privacy',
    kind: 'page',
    template: 'T-TEXT',
    priority: 'A',
    requirements: TEXT,
  }),
  target({
    id: 'terms',
    label: 'Terms',
    sources: ['footer-legal'],
    referencePath: '/terms',
    route: '/terms',
    kind: 'page',
    template: 'T-TEXT',
    priority: 'A',
    requirements: TEXT,
  }),
  target({
    id: 'feed',
    label: 'Release feed',
    sources: ['footer-legal'],
    referencePath: null,
    route: '/changelog/rss.xml',
    kind: 'page',
    template: 'T-FEED',
    priority: 'B',
    requirements: CHANGELOG,
    note: 'Own icon in the legal row (the reference shows profile icons there). Static RSS 2.0 file built from the release data; no reference counterpart observed [ANNAHME].',
  }),
  target({
    id: 'community',
    label: 'Community',
    sources: ['footer-legal'],
    referencePath: 'external: social profiles',
    route: null,
    kind: 'external',
    template: null,
    priority: '-',
    requirements: [],
    note: 'Reference links external profiles; no community page type was observed. Not available (DL-080).',
  }),
  // ---- Homepage sections ----
  target({
    id: 'agents-guide',
    label: 'How agents work',
    sources: ['section:agents'],
    referencePath: '/features/ai-agents',
    route: '/features/agents',
    kind: 'alias',
    template: 'T-FEATURE',
    priority: 'A',
    requirements: FEATURE,
    note: 'Same page as product-agents.',
  }),
  target({
    id: 'pricing',
    label: 'See the plan',
    sources: ['section:who-its-for'],
    referencePath: '/pro',
    route: '/teams',
    kind: 'alias',
    template: 'T-PRICING',
    priority: 'A',
    requirements: PRICING,
    note: 'Pro banner; same page as pricing-teams.',
  }),
  target({
    id: 'releases',
    label: 'View all releases',
    sources: ['section:changelog'],
    referencePath: '/changelog',
    route: '/changelog',
    kind: 'alias',
    template: 'T-LIST',
    priority: 'B',
    requirements: CHANGELOG,
    note: 'Same page as resources-changelog.',
  }),
  target({
    id: 'team-stories',
    label: 'Tell us about your team',
    sources: ['section:teams'],
    referencePath: '/account/showcase',
    route: null,
    kind: 'protected',
    template: 'T-AUTH',
    priority: '-',
    requirements: ['REQ-PG-13'],
    note: 'Reference opens a submission form inside the login area (NOT PUBLIC, NA-001), not a story overview. No overview page type was observed, so none is invented.',
  }),
  target({
    id: 'leave-review',
    label: 'Leave a review',
    sources: ['section:reviews'],
    referencePath: 'external: review platform',
    route: null,
    kind: 'external',
    template: null,
    priority: '-',
    requirements: [],
    note: 'Reference opens an external review platform; it has no review form of its own. No local review demo is invented.',
  }),
  target({
    id: 'all-reviews',
    label: 'All reviews',
    sources: ['section:reviews'],
    referencePath: 'external: review platform',
    route: null,
    kind: 'external',
    template: null,
    priority: '-',
    requirements: [],
    note: 'Reference links the review list of an external platform. Not available.',
  }),
];

const byId = new Map(navTargets.map((entry) => [entry.id, entry]));

/** Look up a navigation target; throws at build time for unknown ids (no silent dead links). */
export function navTarget(id: string): NavTarget {
  const entry = byId.get(id);
  if (!entry) throw new Error(`Unknown navigation target: ${id}`);
  return entry;
}

/** Footer column labels → target ids (same order as `footerColumns` in sections/content.ts). */
export const footerTargetIds: Record<string, readonly string[]> = {
  Product: [
    'product-agents',
    'product-agent-analytics',
    'product-views',
    'product-docs',
    'product-notes',
    'product-dashboards',
    'product-reports',
    'product-initiatives',
    'product-cycles',
    'product-requests',
    'product-all-features',
  ],
  Pricing: ['pricing-hosted', 'pricing-self-hosted', 'pricing-teams', 'pricing-account'],
  Compare: [
    'compare-spreadsheets',
    'compare-sticky-notes',
    'compare-email-threads',
    'compare-chat-channels',
  ],
  Deploy: [
    'deploy-self-hosting',
    'deploy-one-click-platform',
    'deploy-container-compose',
    'deploy-self-hosted-paas',
    'deploy-kubernetes',
  ],
  Resources: [
    'resources-changelog',
    'resources-blog',
    'resources-templates',
    'resources-integrations',
    'resources-referral-program',
    'resources-help-desk',
    'resources-open-source-maintainers',
    'resources-telemetry',
    'resources-issue-tracker',
  ],
};

/** Header flyouts: group → target ids with a one-line description each. */
export const headerGroups = [
  {
    name: 'Features',
    items: [
      ['calm-planning', 'Sprints that close themselves'],
      ['shared-context', 'Docs next to the work'],
      ['agent-handoffs', 'Agents take and return work'],
      ['product-all-features', 'Everything in one tracker'],
    ],
  },
  {
    name: 'Compare',
    items: [
      ['for-small-teams', 'Coming from spreadsheets'],
      ['for-studios', 'Client work out of email'],
      ['for-open-projects', 'Decisions out of chat'],
    ],
  },
  {
    name: 'Resources',
    items: [
      ['build-notes', 'How the product is built'],
      ['design-decisions', 'Why it works this way'],
      ['release-journal', 'What changed in each release'],
    ],
  },
] as const;
