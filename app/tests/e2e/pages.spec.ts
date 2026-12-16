import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { pageRegistry } from '../../src/data/pages.ts';
import { navTargets } from '../../src/data/routes.ts';

// Auftrag 019 – public subpages. Every registered page renders with its own title, description,
// one h1, breadcrumb and footer; navigation targets resolve to built pages; the theme persists
// across page changes; unknown paths get the 404 page; tabs are keyboard operable; every template
// family fits 390/768/1440 px without page overflow and passes axe in both themes.

const families = [...new Set(pageRegistry.map((page) => page.family))];
const representative = families.map(
  (family) => pageRegistry.find((page) => page.family === family)!.route,
);
/** Detail and later-page templates that the first route of a family does not cover. */
const detailRoutes = [
  '/blog/cycle-length',
  '/blog/page/2',
  '/changelog/v0.9.0',
  '/templates/help-desk',
  '/integrations/git-hosting',
  '/integrations/submit',
  '/deploy/kubernetes',
];

async function skipConsent(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem(
      'mirror-consent',
      JSON.stringify({ version: 1, choice: 'declined', savedAt: '2026-12-15T00:00:00.000Z' }),
    ),
  );
}

test.describe('Public pages', () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
  });

  test('renders every registered page with its own title, description, h1 and frame', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const titles = new Set<string>();
    for (const info of pageRegistry) {
      const response = await page.goto(info.route);
      expect(response?.status(), info.route).toBe(200);
      const title = await page.title();
      expect(title, info.route).toMatch(/ \| Project Mirror$/);
      expect(titles.has(title), `duplicate title ${title}`).toBe(false);
      titles.add(title);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0, info.route).toBeGreaterThan(40);
      await expect(page.locator('h1'), info.route).toHaveCount(1);
      await expect(page.locator('main#main-content')).toHaveCount(1);
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(info.label);
      await expect(page.locator('[data-section="footer"]')).toHaveCount(1);
      // No placeholder targets anywhere (DL-061 closed).
      expect(await page.locator('a[href*="#planned-"]').count(), info.route).toBe(0);
    }
    expect(errors).toEqual([]);
  });

  test('links every implemented navigation target to a built page or anchor', async ({ page }) => {
    const built = new Set(pageRegistry.map((info) => info.route));
    for (const target of navTargets) {
      if (target.status !== 'implemented' || !target.route) continue;
      const [path = '/', hash] = target.route.split('#');
      if (path.endsWith('.xml')) continue; // feed: checked by the production crawl
      expect(path === '/' || built.has(path), `${target.id} → ${target.route}`).toBe(true);
      if (hash) {
        await page.goto(path);
        await expect(page.locator(`[id="${hash}"]`), target.id).toHaveCount(1);
      }
    }
    // Unavailable targets render as labelled text, never as links.
    await page.goto('/');
    for (const target of navTargets.filter((entry) => entry.status === 'not-available')) {
      const nodes = page.locator(`[data-nav-target="${target.id}"]`);
      expect(await nodes.count(), target.id).toBeGreaterThan(0);
      for (const node of await nodes.all()) {
        expect(await node.evaluate((element) => element.tagName), target.id).toBe('SPAN');
        await expect(node).toContainText(/not available/i);
      }
    }
  });

  test('navigates from the header flyout and the footer and keeps the theme', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Features', exact: true }).click();
    await page.getByRole('menuitem', { name: /Shared context/ }).click();
    await expect(page).toHaveURL(/\/features\/docs\/?$/);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('wiki');
    // Back via the breadcrumb, then a footer link.
    await page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('link', { name: 'Features' })
      .click();
    await expect(page).toHaveURL(/\/features\/?$/);
    await page
      .locator('.footer-links')
      .getByRole('link', { name: 'Self-hosted', exact: true })
      .click();
    await expect(page).toHaveURL(/\/self-hosted\/?$/);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    // Header "Preview" leads back to the homepage demo; browser back returns.
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: /Preview/ })
      .click();
    await expect(page).toHaveURL(/\/#demo$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/self-hosted\/?$/);
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  });

  test('marks the current page in the footer and the header flyout', async ({ page }) => {
    await page.goto('/features/cycles');
    await expect(page.locator('.footer-links a[aria-current="page"]')).toHaveText('Cycles');
    await expect(page.locator('.flyout a[aria-current="page"]')).toHaveCount(1);
  });

  test('serves the 404 page for unknown paths', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'This page is not on the plan',
    );
    await expect(page.getByRole('link', { name: 'Back to the homepage' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(await page.title()).toBe('Page not found | Project Mirror');
  });

  test('operates the plan tabs with the keyboard', async ({ page }) => {
    await page.goto('/teams');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(6);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel')).toContainText('Audit history');
    await page.keyboard.press('End');
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.first()).toBeFocused();
  });

  test('shows every tab panel without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL ?? ''}/teams`);
    await expect(page.locator('.page-tabs__panel:visible')).toHaveCount(6);
    await expect(page.locator('[role="tablist"]')).toBeHidden();
    await context.close();
  });

  test('labels synthetic prices and keeps every call to action local', async ({ page }) => {
    for (const route of ['/hosted', '/self-hosted', '/teams']) {
      await page.goto(route);
      await expect(page.locator('.demo-notice')).toContainText(
        'All prices and plans are synthetic',
      );
      expect(await page.locator('form').count(), route).toBe(0);
      const external = await page
        .locator('main a[href]')
        .evaluateAll((links) =>
          links
            .map((link) => link.getAttribute('href') ?? '')
            .filter((href) => /^https?:/.test(href)),
        );
      expect(external, route).toEqual([]);
    }
  });

  test('fits every template family at 390, 768 and 1440 px without page overflow', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const route of [
      ...representative,
      ...detailRoutes,
      '/teams',
      '/features/views',
      '/404-check',
    ]) {
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${route} @${width}`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('passes axe on each template family in light and dark, with FAQ open', async ({ page }) => {
    test.setTimeout(240_000);
    for (const theme of ['light', 'dark'] as const) {
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
      for (const route of [...representative, ...detailRoutes, '/teams', '/does-not-exist']) {
        await page.goto(route);
        await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${theme}\\b`));
        const faq = page.locator('.page-faq details').first();
        if ((await faq.count()) > 0) await faq.locator('summary').click();
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations, `${theme} ${route}`).toEqual([]);
      }
    }
  });

  test('keeps the hero illustration inside the page hero in every CSS order', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of ['/self-hosted', '/changelog', '/templates', '/integrations']) {
      await page.goto(route);
      const art = page.locator('.page-hero__art .mascot');
      await expect(art, route).toBeVisible();
      const [box, hero] = await Promise.all([
        art.boundingBox(),
        page.locator('.page-hero').boundingBox(),
      ]);
      expect(box && hero, route).toBeTruthy();
      expect(box!.y, route).toBeGreaterThanOrEqual(hero!.y);
      expect(box!.y + box!.height, route).toBeLessThanOrEqual(hero!.y + hero!.height);
    }
  });
});

test.describe('Editorial pages (Priority B)', () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
  });

  test('lists blog posts with category chips, pagination and articles', async ({ page }) => {
    await page.goto('/blog');
    const chips = page.getByRole('navigation', { name: 'Blog categories' }).getByRole('link');
    await expect(chips.first()).toHaveAttribute('aria-current', 'page');
    const counts = await chips.locator('.chip__count').allTextContents();
    const [all, ...perCategory] = counts.map(Number);
    expect(perCategory.reduce((sum, value) => sum + value, 0)).toBe(all);
    const onFirst = await page.locator('.post-card').count();
    await page.getByRole('link', { name: 'Older posts' }).click();
    await expect(page).toHaveURL(/\/blog\/page\/2\/?$/);
    expect(onFirst + (await page.locator('.post-card').count())).toBe(all);
    await page.getByRole('link', { name: 'Newer posts' }).click();
    await expect(page).toHaveURL(/\/blog\/?$/);

    await page.goto('/blog/category/guides');
    await expect(
      page
        .getByRole('navigation', { name: 'Blog categories' })
        .getByRole('link', { name: /Guides/ }),
    ).toHaveAttribute('aria-current', 'page');
    const first = page.locator('.post-card__title a').first();
    const title = (await first.textContent())?.trim() ?? '';
    await first.click();
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Guides');
    await expect(page.locator('.article__body h2').first()).toBeVisible();
  });

  test('links changelog highlights to release anchors and serves the release feed', async ({
    page,
    request,
  }) => {
    await page.goto('/changelog');
    const highlight = page.locator('.version__highlights a').first();
    const href = (await highlight.getAttribute('href')) ?? '';
    await highlight.click();
    const anchor = href.split('#')[1] ?? '';
    await expect(page.locator(`[id=${anchor}]`)).toBeVisible();
    await expect(page.getByRole('link', { name: /Older: v/ })).toBeVisible();

    const feed = await request.get('/changelog/rss.xml');
    expect(feed.status()).toBe(200);
    const xml = await feed.text();
    expect(xml).toMatch(/^<\?xml/);
    const versions = await page.request
      .get('/changelog')
      .then(async (response) => (await response.text()).match(/class="version__title"/g)?.length);
    expect(xml.match(/<item>/g)?.length).toBe(versions);
    expect(xml).not.toMatch(/https?:\/\//);

    await page.goto('/');
    const version = page.locator('.release__version a').first();
    await version.click();
    await expect(page).toHaveURL(/\/changelog\/v\d/);
    await expect(page.locator('h1')).toHaveText(/^v\d/);
  });

  test('filters templates locally and announces the number of matches', async ({ page }) => {
    await page.goto('/templates');
    const search = page.getByRole('searchbox', { name: 'Search templates' });
    const cards = page.locator('[data-filter-item]');
    const total = await cards.count();
    await search.fill('help desk');
    await expect(page.locator('[data-filter-item]:visible')).toHaveCount(1);
    await expect(page.locator('[data-filter-count]')).toHaveText(`1 of ${total} templates`);
    await search.fill('zzzz');
    await expect(page.locator('[data-filter-item]:visible')).toHaveCount(0);
    await expect(page.locator('[data-filter-empty]')).toBeVisible();
    await search.press('Escape');
    await expect(page.locator('[data-filter-item]:visible')).toHaveCount(total);
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('lists every template without JavaScript and hides the filter field', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${baseURL ?? ''}/templates`);
    await expect(page.getByRole('searchbox')).toBeHidden();
    const total = await page.locator('[data-filter-item]').count();
    await expect(page.locator('[data-filter-item]:visible')).toHaveCount(total);
    await context.close();
  });

  test('groups integrations and opens their tool pages without external links', async ({
    page,
  }) => {
    await page.goto('/integrations');
    const tiles = page.locator('.integration-tile');
    expect(await tiles.count()).toBeGreaterThan(5);
    await tiles.first().click();
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
      'Integrations',
    );
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.locator('.demo-notice')).toContainText('invented');
    const external = await page
      .locator('main a[href]')
      .evaluateAll((links) =>
        links
          .map((link) => link.getAttribute('href') ?? '')
          .filter((href) => /^https?:/.test(href)),
      );
    expect(external).toEqual([]);
  });
});

// Auftrag 020 – VD-019-01 (feature hero split), VD-019-02 (hero band), VD-019-04 (deploy guide
// column), DL-091 (release paths with dots) and the P-035 form surface that never sends.
test.describe('Public page templates (Auftrag 020)', () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
  });

  test('puts the feature copy beside its figure from 1024 px and above it on phones', async ({
    page,
  }) => {
    for (const route of ['/features/agents', '/features/views', '/use-cases/help-desk']) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      const copy = page.locator('.page-hero__copy');
      const figure = page.locator('.page-hero__figure');
      if ((await figure.count()) === 0) continue;
      const [c, f] = [await copy.boundingBox(), await figure.boundingBox()];
      expect(f!.x, route).toBeGreaterThanOrEqual(c!.x + c!.width);
      expect(Math.abs(f!.y + f!.height / 2 - (c!.y + c!.height / 2)), route).toBeLessThan(120);
      expect(c!.x, `${route} copy flush with the header content`).toBe(152);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      const [c2, f2] = [await copy.boundingBox(), await figure.boundingBox()];
      expect(f2!.y, route).toBeGreaterThanOrEqual(c2!.y + c2!.height);
      await expect(page.locator('.page-hero__title')).toHaveCSS('text-align', 'start');
    }
  });

  test('frames the breadcrumb and page head of every family in one hero band', async ({ page }) => {
    test.setTimeout(120_000);
    const routes = [...representative, ...detailRoutes, '/does-not-exist'];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route);
        const band = page.locator('main > .page-band');
        await expect(band, route).toHaveCount(1);
        await expect(band.locator('h1'), route).toHaveCount(1);
        const frame = await band.evaluate((element) => {
          const before = getComputedStyle(element, '::before');
          return {
            left: before.borderLeftWidth,
            right: before.borderRightWidth,
            width: before.width,
            bottom: getComputedStyle(element).borderBottomWidth,
          };
        });
        expect(frame.bottom, route).toBe('1px');
        if (width === 1440) {
          expect(frame, route).toMatchObject({ left: '1px', right: '1px', width: '1280px' });
        } else {
          expect(frame.left, route).toBe('0px');
        }
      }
    }
  });

  test('keeps "On this page" beside deploy guides and moves to sections by keyboard', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/deploy/container-compose');
    const toc = page.getByRole('navigation', { name: 'On this page' });
    const body = page.locator('.page-guide__body');
    const [t, b] = [await toc.boundingBox(), await body.boundingBox()];
    expect(t!.x).toBe(152);
    expect(b!.x).toBeGreaterThanOrEqual(t!.x + t!.width);
    await expect(toc).toHaveCSS('position', 'sticky');
    const links = toc.getByRole('link');
    const count = await links.count();
    expect(count).toBeGreaterThan(3);
    // Every entry points to a heading on the page.
    for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')))) {
      await expect(page.locator(`${href}`)).toHaveCount(1);
    }
    // Keyboard: focus the third entry, press Enter, the heading sits below the sticky header and
    // the list stays in view beside it.
    await links.nth(2).focus();
    await page.keyboard.press('Enter');
    const target = page.locator((await links.nth(2).getAttribute('href'))!);
    // Smooth scrolling (html scroll-behavior) takes a moment; wait for the target to arrive.
    await expect.poll(async () => (await target.boundingBox())!.y).toBeLessThan(300);
    expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(65);
    await expect(page).toHaveURL(/#/);
    expect((await toc.boundingBox())!.y).toBeGreaterThanOrEqual(65);
    expect((await toc.boundingBox())!.y).toBeLessThan(200);
    // Phones: the list comes first, above the text, without overflow.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/deploy/container-compose');
    const [t2, b2] = [await toc.boundingBox(), await body.boundingBox()];
    expect(b2!.y).toBeGreaterThanOrEqual(t2!.y + t2!.height);
  });

  // Auftrag 021 (DL-097): articles and releases share the guide column of the deploy pages.
  for (const [route, name] of [
    ['/blog/board-loading', 'On this page'],
    ['/changelog/v0.9.0', 'In this release'],
  ] as const) {
    test(`puts "${name}" left of the text on ${route} and before it on phones`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      const toc = page.getByRole('navigation', { name });
      const body = page.locator('.page-guide__body');
      const [t, b] = [await toc.boundingBox(), await body.boundingBox()];
      // Reference p-037: list at x 152, head and text from x 416.
      expect(t!.x).toBe(152);
      expect(b!.x).toBe(416);
      expect((await page.getByRole('heading', { level: 1 }).boundingBox())!.x).toBe(416);
      await expect(toc).toHaveCSS('position', 'sticky');
      const links = toc.getByRole('link');
      expect(await links.count()).toBeGreaterThan(2);
      for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')))) {
        await expect(page.locator(`${href}`)).toHaveCount(1);
      }
      await links.nth(1).focus();
      await page.keyboard.press('Enter');
      const target = page.locator((await links.nth(1).getAttribute('href'))!);
      await expect.poll(async () => (await target.boundingBox())!.y).toBeLessThan(300);
      expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(65);
      expect((await toc.boundingBox())!.y).toBeLessThan(200);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      const [t2, b2] = [await toc.boundingBox(), await body.boundingBox()];
      expect(b2!.y).toBeGreaterThanOrEqual(t2!.y + t2!.height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    });
  }

  test('uses the observed release paths with dots and no duplicate hyphen pages', async ({
    page,
  }) => {
    const response = await page.goto('/changelog/v0.9.0');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('v0.9.0');
    expect((await page.goto('/changelog/v0-9-0'))?.status()).toBe(404);
    await page.goto('/changelog');
    const hrefs = await page
      .locator('a[href^="/changelog/v"]')
      .evaluateAll((all) => all.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) expect(href).toMatch(/^\/changelog\/v\d+\.\d+\.\d+(#[\w-]+)?$/);
  });

  test('shows the integration form as an interface only and never sends it', async ({ page }) => {
    const requests: string[] = [];
    await page.goto('/integrations');
    await page.getByRole('link', { name: 'Suggest an integration' }).click();
    await expect(page).toHaveURL(/\/integrations\/submit$/);
    page.on('request', (request) => requests.push(request.url()));
    const form = page.locator('form.form-card');
    expect(await form.getAttribute('action')).toBeNull();
    expect(await form.locator('[name]').count()).toBe(0);
    expect(await form.locator('[type="submit"], input[type="image"]').count()).toBe(0);
    await page.getByLabel('Service name').fill('Example service');
    await page.getByLabel('Website').fill('https://example.com');
    await page.getByLabel('Email').fill('someone@example.com');
    await page.getByLabel('Email').press('Enter');
    const send = page.getByRole('button', { name: 'Send suggestion' });
    await expect(send).toHaveAttribute('aria-disabled', 'true');
    await expect(send).toHaveAccessibleDescription(/not available/);
    // Neither the keyboard nor a pointer (forced past the aria-disabled state) sends anything.
    await send.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await send.click({ force: true });
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/\/integrations\/submit$/);
    expect(
      requests.filter((url) => !url.includes('/@') && !url.includes('/node_modules/')),
    ).toEqual([]);
    await expect(page.getByLabel('Service name')).toHaveValue('Example service');
  });
});
