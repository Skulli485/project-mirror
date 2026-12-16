import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { pageRegistry } from '../../src/data/pages.ts';
import { navTargets } from '../../src/data/routes.ts';

// Auftrag 019 §10 – crawl of the production build: starting at the homepage, every internal link
// is followed (breadth first). Each page must answer 200 without browser errors or requests to
// other hosts, every linked anchor must exist, every registered page must be reachable from the
// homepage, and unknown paths must get the 404 page. A summary is written next to the test results.

const normalize = (path: string) => (path.replace(/\/+$/, '') || '/').replace(/\/index\.html$/, '');

test('reaches every public page from the homepage without broken links or errors', async ({
  page,
  baseURL,
}, testInfo) => {
  test.setTimeout(600_000);
  const origin = new URL(baseURL ?? 'http://127.0.0.1:4322').origin;
  await page.addInitScript(() =>
    localStorage.setItem(
      'mirror-consent',
      JSON.stringify({ version: 1, choice: 'declined', savedAt: '2026-12-15T00:00:00.000Z' }),
    ),
  );
  const errors: string[] = [];
  const external = new Set<string>();
  let current = '/';
  page.on('pageerror', (error) => errors.push(`${current}: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${current}: ${message.text()}`);
  });
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin !== origin) external.add(url.href);
  });

  const queue = ['/'];
  const seen = new Set(queue);
  const statuses = new Map<string, number>();
  const anchors: { from: string; path: string; hash: string }[] = [];
  const files = new Set<string>();
  const outbound = new Set<string>();

  while (queue.length > 0) {
    current = queue.shift()!;
    const response = await page.goto(current);
    statuses.set(current, response?.status() ?? 0);
    const links = await page
      .locator('a[href]')
      .evaluateAll((elements) => elements.map((element) => (element as HTMLAnchorElement).href));
    for (const href of links) {
      const url = new URL(href);
      if (url.origin !== origin) {
        outbound.add(url.href);
        continue;
      }
      const path = normalize(url.pathname);
      if (url.hash.length > 1) anchors.push({ from: current, path, hash: url.hash.slice(1) });
      // File extensions start with a letter (rss.xml); release paths such as /changelog/v0.9.0
      // are pages (Auftrag 020, DL-091).
      if (/\.[a-z][a-z0-9]*$/i.test(path)) {
        files.add(path);
        continue;
      }
      if (!seen.has(path)) {
        seen.add(path);
        queue.push(path);
      }
    }
  }

  // Anchors: the target element exists on the target page.
  const missingAnchors: string[] = [];
  const byPath = new Map<string, Set<string>>();
  for (const anchor of anchors) {
    if (!byPath.has(anchor.path)) byPath.set(anchor.path, new Set());
    byPath.get(anchor.path)!.add(anchor.hash);
  }
  for (const [path, hashes] of byPath) {
    current = path;
    await page.goto(path);
    for (const hash of hashes) {
      if ((await page.locator(`[id="${hash}"]`).count()) !== 1)
        missingAnchors.push(`${path}#${hash}`);
    }
  }

  // Non-HTML files (feed) answer 200.
  const fileStatuses: Record<string, number> = {};
  for (const file of files) {
    fileStatuses[file] = (await page.request.get(file)).status();
  }

  const broken = [...statuses].filter(([, status]) => status !== 200);
  const unreachable = pageRegistry
    .map((info) => info.route)
    .filter((route) => !statuses.has(normalize(route)));
  const implementedTargets = navTargets.filter((target) => target.route !== null);

  writeFileSync(
    testInfo.outputPath('crawl-summary.json'),
    JSON.stringify(
      {
        origin,
        pages: statuses.size,
        routes: [...statuses.keys()].sort(),
        files: fileStatuses,
        anchorsChecked: anchors.length,
        uniqueAnchors: [...byPath.values()].reduce((sum, set) => sum + set.size, 0),
        outboundLinks: [...outbound].sort(),
        broken,
        missingAnchors,
        unreachable,
        externalRequests: [...external],
        errors,
        implementedTargets: implementedTargets.length,
      },
      null,
      2,
    ),
  );

  expect(broken).toEqual([]);
  expect(missingAnchors).toEqual([]);
  expect(Object.values(fileStatuses).every((status) => status === 200)).toBe(true);
  expect(unreachable).toEqual([]);
  expect(external).toEqual(new Set());
  expect(errors).toEqual([]);
  // Every navigation target with a route is reached by the crawl.
  for (const target of implementedTargets) {
    const path = normalize(target.route!.split('#')[0] ?? '/');
    if (/\.[a-z0-9]+$/i.test(path)) expect(files.has(path), target.id).toBe(true);
    else expect(statuses.get(path), target.id).toBe(200);
  }
});

test('answers unknown paths with the 404 page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This page is not on the plan');
  await expect(page.getByRole('link', { name: 'Back to the homepage' })).toHaveAttribute(
    'href',
    '/',
  );
});

test('serves the release feed as RSS with one item per release', async ({ request }) => {
  const response = await request.get('/changelog/rss.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/xml/);
  const xml = await response.text();
  expect(xml).toContain('<rss version="2.0">');
  const changelog = await (await request.get('/changelog')).text();
  expect(xml.match(/<item>/g)?.length).toBe(changelog.match(/class="version__title"/g)?.length);
});
