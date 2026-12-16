import { expect, test, type Page } from '@playwright/test';

// Auftrag 021 (§4): cross-browser smoke tests against the production build. Each test runs in
// Chromium, Firefox and WebKit (Playwright builds) at 1440×900 and 390×844. These tests check
// behaviour and fallbacks that differ between engines; pixel layout stays in the Chromium suites.

const CONSENT = JSON.stringify({
  version: 1,
  choice: 'declined',
  savedAt: '2026-12-15T00:00:00.000Z',
});

/** Collects page errors, console errors and requests that leave 127.0.0.1. */
function watch(page: Page) {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    const url = request.url();
    if (!/^(data:|blob:|about:)/.test(url) && !url.startsWith('http://127.0.0.1:4326/')) {
      external.push(url);
    }
  });
  return { errors, external };
}

async function skipConsent(page: Page) {
  await page.addInitScript((value) => localStorage.setItem('mirror-consent', value), CONSENT);
}

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

/** Visible text elements outside decorative subtrees whose effective opacity is below `min`. */
function faintText(page: Page, min = 0.5) {
  return page.evaluate((threshold) => {
    const faint: string[] = [];
    for (const element of document.querySelectorAll<HTMLElement>(
      'main :is(h1, h2, h3, p, li, a, button)',
    )) {
      if (element.closest('[aria-hidden="true"], [hidden], .sr-only')) continue;
      if (!element.getClientRects().length || !element.textContent?.trim()) continue;
      const style = getComputedStyle(element);
      if (style.visibility !== 'visible') continue;
      let opacity = 1;
      for (let node: Element | null = element; node; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      if (opacity < threshold) faint.push(`${element.tagName} ${element.textContent.trim()}`);
    }
    return faint.slice(0, 10);
  }, min);
}

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
}

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
  });

  test('loads without errors, external requests, overflow or permanently faint text', async ({
    page,
  }) => {
    const seen = watch(page);
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await scrollThrough(page);
    await page.waitForTimeout(400);
    expect(await faintText(page)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
      page.viewportSize()!.width,
    );
    expect(seen.errors).toEqual([]);
    expect(seen.external).toEqual([]);
  });

  test('switches all hero modes and reaches every demo view', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.locator('[data-hero]');
    for (const [mode, first] of [
      ['Plan', 'board'],
      ['Automate', 'delegation'],
      ['Collaborate', 'board'],
    ] as const) {
      await page.getByRole('radio', { name: mode }).click();
      await expect(page.getByRole('radio', { name: mode })).toHaveAttribute('aria-checked', 'true');
      if (mode !== 'Plan') await expect(hero).toHaveAttribute('data-view', first);
    }
    if (isPhone(page)) return; // phones show a reduced hero without the view tabs (013-F)
    for (const [mode, views] of [
      ['Plan', ['board', 'table', 'timeline', 'calendar']],
      ['Automate', ['delegation', 'mentions', 'schedules', 'ai-chat', 'workflows']],
    ] as const) {
      await page.getByRole('radio', { name: mode }).click();
      for (const view of views) {
        const tab = page.locator(`[data-hero] [role="tab"][data-view="${view}"]`);
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(hero).toHaveAttribute('data-view', view);
        await expect(page.locator(`[role="tabpanel"][data-panel="${view}"]`)).toBeVisible();
      }
    }
  });

  test('advances hero and manage autoplay and stops both on pause', async ({ page }) => {
    // Real time by design (no fake clock across engines): two 6.5-s steps plus two 7.5-s holds
    // already take ~28 s, so this one test gets its own budget; assertions are unchanged.
    test.setTimeout(60_000);
    await page.goto('/');
    const hero = page.locator('[data-hero]');
    const start = await hero.getAttribute('data-view');
    await expect.poll(() => hero.getAttribute('data-view'), { timeout: 10_000 }).not.toBe(start);
    await page.getByRole('button', { name: 'Pause automatic preview' }).click();
    const held = await hero.getAttribute('data-view');
    await page.waitForTimeout(7_500);
    expect(await hero.getAttribute('data-view')).toBe(held);

    const selected = page.locator(
      '[role="tab"][aria-controls^="manage-panel-"][aria-selected="true"]',
    );
    await page.locator('.manage-panels').scrollIntoViewIfNeeded();
    const first = await selected.getAttribute('id');
    await expect.poll(() => selected.getAttribute('id'), { timeout: 10_000 }).not.toBe(first);
    await page.getByRole('button', { name: 'Pause automatic tab rotation' }).click();
    const kept = await selected.getAttribute('id');
    await page.waitForTimeout(7_500);
    expect(await selected.getAttribute('id')).toBe(kept);
  });

  test('switches the theme and keeps it across reloads and pages', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await page.goto('/blog');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).not.toBe('rgb(255, 255, 255)');
  });

  test('opens the navigation for the viewport and closes it with Escape', async ({ page }) => {
    await page.goto('/');
    if (isPhone(page)) {
      const button = page.locator('[data-mobile-menu-button]');
      await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeHidden();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      return;
    }
    const features = page.getByRole('button', { name: 'Features', exact: true });
    const menu = page.getByRole('menu', { name: 'Features' });
    // Pointer: opens and closes. WebKit (like Safari) does not focus a button on mouse click, so
    // focus is only asserted on the keyboard path below.
    await features.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    // Keyboard: Enter opens, Escape closes and focus returns to the trigger.
    await features.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(features).toBeFocused();
  });

  test('opens the runner and health popovers', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const more = page.getByRole('button', { name: '5 more runners' });
    await more.scrollIntoViewIfNeeded();
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    const health = page.getByRole('button', { name: /At risk · 14\/22/ });
    await health.scrollIntoViewIfNeeded();
    await health.click();
    await expect(health).toHaveAttribute('aria-expanded', 'true');
  });

  test('pauses the language marquee', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Pause scrolling language list' });
    await toggle.scrollIntoViewIfNeeded();
    await toggle.click();
    await expect(
      page.getByRole('button', { name: 'Resume scrolling language list' }),
    ).toBeVisible();
    await expect(page.locator('.marquee-shell--languages')).toHaveAttribute('data-paused', '');
    const states = await page
      .locator('.marquee-shell--languages .marquee__track')
      .evaluateAll((tracks) =>
        tracks.flatMap((track) => track.getAnimations().map((animation) => animation.playState)),
      );
    expect(states.length).toBeGreaterThan(0);
    expect(states.every((state) => state === 'paused')).toBe(true);
  });

  test('draws the particle canvas and resolves every SVG sprite reference', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(800);
    const painted = await page.locator('[data-hero-particles]').evaluate((node) => {
      const canvas = node as HTMLCanvasElement;
      const context = canvas.getContext('2d');
      if (!context || !canvas.width || !canvas.height) return 0;
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let count = 0;
      for (let index = 3; index < data.length; index += 4) if (data[index]) count += 1;
      return count;
    });
    expect(painted).toBeGreaterThan(0);
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('use')]
        .map((use) => use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '')
        .filter((href) => href.startsWith('#') && !document.getElementById(href.slice(1))),
    );
    expect(missing).toEqual([]);
    const art = page.locator('[data-art^="A-IMG"]');
    expect(await art.count()).toBeGreaterThanOrEqual(10);
  });

  test('runs Mira, the footer scene and the social bot and pauses the scene', async ({ page }) => {
    await page.goto('/');
    // The bot yields while it would cover content (DL-084/S6); somewhere along the page it shows.
    const bot = page.locator('[data-social-bot]');
    if (isPhone(page)) {
      // DL-037: below 1024 px the bot would always cover content and is not shown at all.
      await expect(bot).toBeHidden();
    }
    let shown = isPhone(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height && !shown; y += 500) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(150);
      shown = await bot.isVisible();
    }
    expect(shown).toBe(true);
    const scene = page.locator('[data-art="A-CNV-12"]');
    await scene.scrollIntoViewIfNeeded();
    await expect(scene).toHaveAttribute('data-art-active', '');
    const running = () =>
      scene.evaluate(
        (root) =>
          root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length,
      );
    await expect.poll(running).toBeGreaterThan(3);
    await scene.locator('[data-art-toggle]').click();
    await expect(scene).toHaveAttribute('data-art-paused', '');
    await expect.poll(running).toBe(0);
  });
});

test.describe('Consent', () => {
  test('asks once, keeps the choice and reopens from cookie settings', async ({ page }) => {
    const seen = watch(page);
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: 'Cookies and tracking' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Decline' }).click();
    await expect(dialog).toBeHidden();
    await page.reload();
    await expect(dialog).toBeHidden();
    await page.getByRole('button', { name: 'Cookie settings' }).click();
    await expect(dialog).toBeVisible();
    expect(seen.external).toEqual([]);
  });
});

test.describe('Fallbacks', () => {
  test('shows every animated element in its end state under reduced motion', async ({ page }) => {
    await skipConsent(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await scrollThrough(page);
    const reveals = await page
      .locator('.reveal')
      .evaluateAll((all) =>
        all.filter(
          (el) => getComputedStyle(el).opacity !== '1' || getComputedStyle(el).transform !== 'none',
        ),
      );
    expect(reveals).toHaveLength(0);
    expect(await faintText(page)).toEqual([]);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('keeps the homepage and a guide page readable', async ({ page }) => {
      for (const route of ['/', '/blog/board-loading']) {
        await page.goto(route);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await scrollThrough(page);
        expect(await faintText(page), route).toEqual([]);
      }
    });
  });
});

test.describe('Public pages', () => {
  test.beforeEach(async ({ page }) => {
    await skipConsent(page);
  });

  for (const route of [
    '/features/agents',
    '/blog',
    '/blog/board-loading',
    '/changelog/v0.9.0',
    '/deploy/container-compose',
    '/integrations/submit',
  ]) {
    test(`renders ${route} without errors, overflow or external requests`, async ({ page }) => {
      const seen = watch(page);
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
        page.viewportSize()!.width,
      );
      const toc = page.locator('.page-guide__toc');
      if (await toc.count()) {
        const link = toc.getByRole('link').nth(1);
        const target = page.locator((await link.getAttribute('href'))!);
        await link.focus();
        await page.keyboard.press('Enter');
        await expect.poll(async () => (await target.boundingBox())!.y).toBeLessThan(300);
        expect((await target.boundingBox())!.y).toBeGreaterThanOrEqual(64);
        if (!isPhone(page)) await expect(toc).toHaveCSS('position', 'sticky');
      }
      expect(seen.errors).toEqual([]);
      expect(seen.external).toEqual([]);
    });
  }

  test('never sends the integration form', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', (request) => {
      if (request.method() !== 'GET') posts.push(request.url());
    });
    await page.goto('/integrations/submit');
    const send = page.getByRole('button', { name: 'Send suggestion' });
    await expect(send).toHaveAttribute('aria-disabled', 'true');
    await send.click({ force: true });
    await send.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/integrations\/submit$/);
    expect(posts).toEqual([]);
  });

  test('answers unknown paths with the 404 page', async ({ page }) => {
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('link', { name: 'Back to the homepage' })).toBeVisible();
  });
});
