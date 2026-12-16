// Auftrag 019: registry of every built public page (route → label, summary, template). Card blocks
// and the route tests read it; an unknown route fails the build, so no card can point to a page
// that does not exist.
import { blogCategories } from './blog.ts';
import { comparePages } from './compare.ts';
import { deployPages } from './deploy.ts';
import { featureHub, featurePages } from './features.ts';
import { integrationRoute, integrations } from './integrations.ts';
import type { MarketingPage } from './page-model.ts';
import { pricingPages } from './pricing.ts';
import { releaseList, releaseRoute } from './releases.ts';
import type { TemplateId } from './routes.ts';
import { templateRoute, projectTemplates } from './templates.ts';
import { textPages } from './text-pages.ts';
import { referralPage, useCasePages } from './use-cases.ts';

export interface PageInfo {
  route: string;
  label: string;
  summary: string;
  template: TemplateId | 'T-404';
  family: string;
}

const fromMarketing =
  (family: string) =>
  (page: MarketingPage): PageInfo => ({
    route: page.route,
    label: page.label,
    summary: page.summary,
    template: page.template,
    family,
  });

/** Marketing-type pages rendered by components/page/MarketingPage.astro. */
export const marketingPages: readonly MarketingPage[] = [
  featureHub,
  ...featurePages,
  ...pricingPages,
  ...comparePages,
  ...deployPages,
  ...useCasePages,
  referralPage,
];

export const pageRegistry: readonly PageInfo[] = [
  fromMarketing('features')(featureHub),
  ...featurePages.map(fromMarketing('features')),
  ...pricingPages.map(fromMarketing('pricing')),
  ...comparePages.map(fromMarketing('compare')),
  ...deployPages.map(fromMarketing('deploy')),
  ...useCasePages.map(fromMarketing('use-cases')),
  fromMarketing('referral')(referralPage),
  ...textPages.map((page) => ({
    route: page.route,
    label: page.label,
    summary: page.summary,
    template: 'T-TEXT' as const,
    family: 'text',
  })),
  // Editorial family (Priority B). Blog articles and blog page 2+ come from the content collection
  // and are covered by the route crawl; categories are static.
  {
    route: '/blog',
    label: 'Blog',
    summary: 'Build notes, design decisions and guides from the team.',
    template: 'T-LIST',
    family: 'blog',
  },
  ...blogCategories.map((category) => ({
    route: `/blog/category/${category.slug}`,
    label: category.label,
    summary: category.description,
    template: 'T-LIST' as const,
    family: 'blog',
  })),
  {
    route: '/changelog',
    label: 'Changelog',
    summary: 'Notes for every version, newest first.',
    template: 'T-LIST',
    family: 'changelog',
  },
  ...releaseList.map((entry) => ({
    route: releaseRoute(entry),
    label: entry.version,
    summary: entry.summary,
    template: 'T-DETAIL' as const,
    family: 'changelog',
  })),
  {
    route: '/templates',
    label: 'Templates',
    summary: 'Project setups other teams run on, ready to look through.',
    template: 'T-LIST',
    family: 'templates',
  },
  ...projectTemplates.map((entry) => ({
    route: templateRoute(entry),
    label: entry.title,
    summary: entry.summary,
    template: 'T-DETAIL' as const,
    family: 'templates',
  })),
  {
    route: '/integrations',
    label: 'Integrations',
    summary: 'Tools your agents can use, with keys kept on the server.',
    template: 'T-LIST',
    family: 'integrations',
  },
  ...integrations.map((entry) => ({
    route: integrationRoute(entry),
    label: entry.name,
    summary: entry.summary,
    template: 'T-DETAIL' as const,
    family: 'integrations',
  })),
  // Auftrag 020 (DL-089, REQ-PG-11): visible form surface of P-035, interface only, never sends.
  {
    route: '/integrations/submit',
    label: 'Suggest an integration',
    summary: 'The suggestion form for a new integration, shown as an interface only.',
    template: 'T-FORM',
    family: 'integrations',
  },
];

const byRoute = new Map(pageRegistry.map((page) => [page.route, page]));

export function pageInfo(route: string): PageInfo {
  const info = byRoute.get(route.split('#')[0] ?? route);
  if (!info) throw new Error(`No built page for route ${route}`);
  return info;
}

export function marketingPage(route: string): MarketingPage {
  const page = marketingPages.find((entry) => entry.route === route);
  if (!page) throw new Error(`No marketing page for route ${route}`);
  return page;
}

/** Non-HTML files that are part of the build (src/pages/changelog/rss.xml.ts). */
const builtFiles = new Set<string>(['/changelog/rss.xml']);

/**
 * The route of a navigation target if its page exists in this build, else null. Navigation only
 * links built pages, so an interrupted or partial build never contains dead links.
 */
export function builtRoute(route: string | null): string | null {
  if (!route) return null;
  const path = route.split('#')[0] || '/';
  return path === '/' || byRoute.has(path) || builtFiles.has(path) ? route : null;
}
