// Auftrag 019 – Priorität C: deployment guides (T-DEPLOY, P-028…P-031). Structure observed in the
// reference (hero, "on this page", requirements, install, environment, reverse proxy, updates; the
// one-click page with two tabs). Project Mirror publishes no images, charts or packages, so every
// command is illustrative and the page says so (DEMO_COMMANDS_NOTICE). Names such as
// "mirror-web" are placeholders, not published artefacts. [PLATZHALTER]
import { DEMO_COMMANDS_NOTICE, type Block, type MarketingPage } from './page-model.ts';

const crumbs = [{ label: 'Self-hosted', href: '/self-hosted' }] as const;

const environment: Block = {
  kind: 'table',
  eyebrow: 'Configuration',
  title: 'Environment variables',
  lead: 'Every setting is an environment variable; secrets are generated once and kept out of the image.',
  columns: ['Variable', 'Required', 'Purpose'],
  rows: [
    ['APP_URL', true, 'Public address of the web app, with https.'],
    ['DATABASE_URL', true, 'Connection string of the database.'],
    ['SESSION_SECRET', true, 'Random value that signs sessions; generate it once.'],
    ['FILE_STORAGE', false, 'Where uploads are kept: a volume or an object store.'],
    ['MAIL_FROM', false, 'Sender address for invitations and notifications.'],
  ],
  note: 'Placeholder names for illustration; nothing in this reconstruction reads them.',
};

const updates: Block = {
  kind: 'steps',
  eyebrow: 'Operations',
  title: 'Updates and backups',
  steps: [
    {
      title: 'Back up first',
      text: 'Dump the database and copy the upload storage before every update.',
    },
    {
      title: 'Pull the new version',
      text: 'Each release names the version to pull; migrations run on start.',
    },
    {
      title: 'Check the instance',
      text: 'Sign in, open a project and look at the release notes in the changelog.',
    },
  ],
};

function guide(input: {
  slug: string;
  label: string;
  summary: string;
  title: string;
  description: string;
  heroTitle: string;
  lead: string;
  requirements: readonly (readonly [string, string])[];
  install: Block;
  proxy: string;
  faq: readonly { q: string; a: string }[];
}): MarketingPage {
  return {
    route: `/deploy/${input.slug}`,
    template: 'T-DEPLOY',
    title: input.title,
    description: input.description,
    label: input.label,
    summary: input.summary,
    breadcrumb: crumbs,
    toc: true,
    hero: {
      kicker: 'Self-hosting',
      title: input.heroTitle,
      lead: input.lead,
      actions: [{ label: 'Compare hosting options', href: '/self-hosted', variant: 'inverse' }],
      art: 'run',
      notice: DEMO_COMMANDS_NOTICE,
    },
    blocks: [
      {
        kind: 'table',
        eyebrow: 'Before you start',
        title: 'Requirements',
        columns: ['You need', 'Why'],
        rows: input.requirements,
      },
      input.install,
      environment,
      {
        kind: 'split',
        eyebrow: 'Network',
        title: 'Reverse proxy and first sign-in',
        text: input.proxy,
        points: [
          'TLS ends at the proxy; the app only listens locally',
          'The first person to sign in becomes the owner',
          'Invite the team from the workspace settings',
        ],
      },
      updates,
      { kind: 'faq', title: 'Questions about this setup', items: input.faq },
    ],
  };
}

export const deployPages: readonly MarketingPage[] = [
  guide({
    slug: 'one-click-platform',
    label: 'One-click platform',
    summary: 'Your own instance on a hosting platform, with secrets generated for you.',
    title: 'Deploy on a one-click platform',
    description:
      'Run your own Project Mirror instance on a one-click hosting platform: template or repository, generated secrets, updates. Illustrative steps.',
    heroTitle: 'Your own planner, without touching a server',
    lead: 'Pick a platform template, press deploy and let it generate the secrets. Updates arrive as a new version you approve.',
    requirements: [
      ['An account on a hosting platform', 'It runs the containers and the database for you.'],
      ['A domain (optional)', 'The platform gives you an address; a custom domain is extra.'],
      ['About ten minutes', 'Most of it is waiting for the first build.'],
    ],
    install: {
      kind: 'tabs',
      eyebrow: 'Install',
      title: 'Two ways to deploy',
      tabs: [
        {
          label: 'From a template',
          title: 'Deploy from the platform template',
          text: 'The template creates the web app, the worker and the database, and fills in every secret.',
          points: [
            'Open the template',
            'Choose a region',
            'Press deploy and wait for the first build',
          ],
        },
        {
          label: 'From the repository',
          title: 'Connect your own copy of the repository',
          text: 'Fork the repository and point the platform at it, so you decide when to update.',
          code: [
            '# illustrative',
            'git clone <your-fork>',
            'platform up --service web --service worker',
          ],
        },
      ],
    },
    proxy:
      'The platform terminates TLS and routes the address to the web app. Open the address it shows, sign in with the first account and invite the team.',
    faq: [
      {
        q: 'Is there a real template for this?',
        a: 'No. Project Mirror is a reconstruction study and publishes no template. The page shows the shape of the setup.',
      },
      {
        q: 'Who pays for the platform?',
        a: 'In a real setup, the platform bills you for the resources. There is nothing to pay in this reconstruction.',
      },
    ],
  }),
  guide({
    slug: 'container-compose',
    label: 'Container compose',
    summary: 'Any server with a container runtime, behind a TLS reverse proxy.',
    title: 'Self-host with container compose',
    description:
      'Self-host Project Mirror on any server with a container runtime and compose: requirements, one command to start, environment variables, proxy and updates. Illustrative.',
    heroTitle: 'Self-host with container compose',
    lead: 'Any server with a container runtime, behind a TLS reverse proxy. One command starts the database, file storage and the app services.',
    requirements: [
      ['A server with a container runtime', 'Compose starts five containers.'],
      ['A TLS reverse proxy', 'Anything that terminates TLS and forwards to the app port.'],
      ['A domain you control', 'One hostname for the web app.'],
    ],
    install: {
      kind: 'steps',
      eyebrow: 'Install',
      title: 'Install',
      steps: [
        {
          title: 'Get the compose file',
          text: 'Download the compose file and the example environment file.',
          code: ['# illustrative', 'curl -O <compose-file-url>', 'cp example.env .env'],
        },
        {
          title: 'Fill in the environment',
          text: 'Set the address and generate the secrets.',
          code: ['openssl rand -hex 32  # SESSION_SECRET'],
        },
        {
          title: 'Start',
          text: 'Start the stack in the background.',
          code: ['docker compose up -d'],
        },
      ],
    },
    proxy:
      'Point the proxy at the web container. A single site block with TLS is enough; the API is served under the same hostname.',
    faq: [
      {
        q: 'Can I use a managed database?',
        a: 'In a real setup, yes: set DATABASE_URL and remove the database service from the compose file.',
      },
      {
        q: 'Are these commands tested?',
        a: 'No. They illustrate the steps; Project Mirror publishes no images.',
      },
    ],
  }),
  guide({
    slug: 'self-hosted-paas',
    label: 'Self-hosted PaaS',
    summary: 'Paste one compose file into your own platform and let it handle TLS.',
    title: 'Deploy on a self-hosted PaaS',
    description:
      'Run Project Mirror on your own self-hosted platform-as-a-service: paste the compose file, set the domain, let the platform handle TLS and restarts. Illustrative steps.',
    heroTitle: 'Deploy on a self-hosted PaaS',
    lead: 'If you already run your own platform for apps, paste one compose file, set the domain and let the platform handle TLS and restarts.',
    requirements: [
      ['A self-hosted PaaS', 'It runs compose stacks and issues certificates.'],
      ['A domain pointed at it', 'The platform requests the certificate.'],
      ['Persistent volumes', 'For the database and uploads.'],
    ],
    install: {
      kind: 'steps',
      eyebrow: 'Install',
      title: 'Install',
      steps: [
        { title: 'Create a service', text: 'Choose "compose" as the source.' },
        {
          title: 'Paste the file',
          text: 'Use the self-host compose file and save.',
          code: ['# illustrative', 'compose.selfhost.yml'],
        },
        { title: 'Set the domain', text: 'Attach your domain to the web service and deploy.' },
      ],
    },
    proxy:
      'The platform is the proxy: it issues the certificate and routes the domain to the web service. Sign in with the first account when it is up.',
    faq: [
      {
        q: 'Which platforms work?',
        a: 'Any platform that runs compose files with volumes. No specific product is endorsed here.',
      },
    ],
  }),
  guide({
    slug: 'kubernetes',
    label: 'Kubernetes',
    summary: 'Install with a chart and a values file on a cluster you already run.',
    title: 'Deploy on Kubernetes',
    description:
      'Install Project Mirror on a Kubernetes cluster with a chart and a values file: requirements, install, ingress, secrets and upgrades. Illustrative steps.',
    heroTitle: 'Deploy on Kubernetes',
    lead: 'For teams that already run a cluster: one chart, one values file, your ingress and your secrets.',
    requirements: [
      ['A cluster and a package manager', 'The chart installs the app services.'],
      ['An ingress controller', 'Routes the hostname to the web service with TLS.'],
      ['A database', 'Managed or in-cluster; the chart does not run one by default.'],
    ],
    install: {
      kind: 'steps',
      eyebrow: 'Install',
      title: 'Install',
      steps: [
        {
          title: 'Write a values file',
          text: 'Set the hostname, the database secret and the storage class.',
          code: ['# illustrative', 'host: plan.example.internal'],
        },
        {
          title: 'Install the chart',
          text: 'Install into its own namespace.',
          code: ['helm install mirror charts/mirror -f values.yaml'],
        },
        { title: 'Watch the rollout', text: 'Wait until every pod is ready, then open the host.' },
      ],
    },
    proxy:
      'The ingress terminates TLS and forwards to the web service. Keep the session secret in a cluster secret, not in the values file.',
    faq: [
      {
        q: 'Is there a published chart?',
        a: 'No. The chart name and values are placeholders for illustration.',
      },
    ],
  }),
];
