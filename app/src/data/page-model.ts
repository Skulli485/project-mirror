// Auftrag 019 – shared page model B1 (IMPLEMENTATION_PLAN §4.1): kicker, hero, typed section blocks,
// SEO. Feature, pricing, compare, use-case and deploy pages are data for ONE template
// (components/page/MarketingPage.astro); only the block mix differs. All copy is original and
// synthetic; prices and offers are demonstration content and labelled as such on the page.
import type { VignetteName } from '../illustrations/vignettes.ts';
import type { TemplateId } from './routes.ts';

/** Existing homepage demos that a page may show as a decorative figure (aria-hidden, inert). */
export type DemoId =
  | 'board'
  | 'table'
  | 'timeline'
  | 'calendar'
  | 'delegation'
  | 'mentions'
  | 'schedules'
  | 'ai-chat'
  | 'workflows'
  | 'goals'
  | 'cycles'
  | 'dashboards'
  | 'roles';

/** Lucide icons used by grid blocks (mapped in components/page/BlockIcon.astro). */
export type IconId =
  | 'bot'
  | 'chart'
  | 'clock'
  | 'cloud'
  | 'code'
  | 'file'
  | 'filter'
  | 'flag'
  | 'git'
  | 'inbox'
  | 'key'
  | 'layers'
  | 'lock'
  | 'message'
  | 'refresh'
  | 'server'
  | 'shield'
  | 'sticky'
  | 'target'
  | 'users'
  | 'wallet'
  | 'zap';

export interface Action {
  label: string;
  href: string;
  variant: 'primary' | 'inverse';
}

export interface Plan {
  name: string;
  price: string;
  period: string;
  summary: string;
  features: readonly string[];
  highlight?: boolean;
}

export type Block =
  | {
      kind: 'split';
      id?: string;
      eyebrow: string;
      title: string;
      text: string;
      points?: readonly string[];
      /** Link to a built page below the text (route checked against the page registry). */
      link?: string;
      demo?: DemoId;
      code?: readonly string[];
      reverse?: boolean;
    }
  | {
      kind: 'grid';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      items: readonly { title: string; text: string; icon: IconId }[];
    }
  | {
      kind: 'table';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      columns: readonly string[];
      rows: readonly (readonly (string | boolean)[])[];
      note?: string;
    }
  | {
      kind: 'steps';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      steps: readonly { title: string; text: string; code?: readonly string[] }[];
      note?: string;
    }
  | {
      kind: 'plans';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      plans: readonly Plan[];
    }
  | {
      kind: 'tabs';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      tabs: readonly {
        label: string;
        title: string;
        text: string;
        points?: readonly string[];
        code?: readonly string[];
      }[];
    }
  | {
      kind: 'cards';
      id?: string;
      eyebrow?: string;
      title: string;
      lead?: string;
      /** Local routes; label and description come from the page registry. */
      routes: readonly string[];
    }
  | {
      kind: 'faq';
      id?: string;
      title: string;
      items: readonly { q: string; a: string }[];
    }
  | {
      kind: 'quote';
      text: string;
      name: string;
      role: string;
      initials: string;
    };

export interface MarketingPage {
  route: string;
  template: TemplateId;
  /** Document title (without the site suffix) and meta description. */
  title: string;
  description: string;
  /** Short label for breadcrumbs and cards. */
  label: string;
  summary: string;
  breadcrumb: readonly { label: string; href: string }[];
  hero: {
    kicker: string;
    title: string;
    lead: string;
    actions: readonly Action[];
    demo?: DemoId;
    art?: VignetteName;
    /** Visible demonstration notice (pricing, deploy, referral). */
    notice?: string;
  };
  blocks: readonly Block[];
  /** Show an "On this page" list of the block headings below the hero (deploy guides, P-028). */
  toc?: boolean;
}

export const DEMO_PRICING_NOTICE =
  'Demonstration content: Project Mirror is a reconstruction study, not a commercial service. All prices and plans are synthetic. There is no sign-up, order or payment.';

export const DEMO_COMMANDS_NOTICE =
  'Illustrative commands: Project Mirror publishes no images, charts or packages. The steps show the shape of a deployment, they do not install anything.';

/** Calls to action that exist in the reconstruction (no sign-up, no download). */
export const tryPreview: Action = { label: 'Try the preview', href: '/#demo', variant: 'primary' };
