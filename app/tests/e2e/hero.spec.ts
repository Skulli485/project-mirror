import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Auftrag 017-A: after page.clock.install() fake time keeps flowing at real speed, so on a slow
    machine the real duration of clicks and assertions (≈ 0.8 s per click measured) ate the
    100–200 ms margins of the dwell tests. Pausing after load makes runFor() the only source of
    elapsed time; the asserted timings are unchanged. */
async function pauseClock(page: Page) {
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1_000);
}

const views = [
  'board',
  'table',
  'timeline',
  'calendar',
  'delegation',
  'mentions',
  'schedules',
  'ai-chat',
  'workflows',
];

test.describe('S2 interactive hero', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
  });

  test('starts in Collaborate and maps all three modes to valid views', async ({ page }) => {
    const hero = page.locator('[data-hero]');
    await expect(page.getByRole('radio', { name: 'Collaborate' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(hero).toHaveAttribute('data-view', 'board');

    await page.getByRole('radio', { name: 'Plan' }).click();
    await expect(hero).toHaveAttribute('data-mode', 'plan');
    await expect(page.locator('[data-hero]').getByRole('tab')).toHaveCount(4);

    await page.getByRole('radio', { name: 'Automate' }).click();
    await expect(hero).toHaveAttribute('data-mode', 'automate');
    await expect(hero).toHaveAttribute('data-view', 'delegation');
    await expect(page.locator('[data-hero]').getByRole('tab')).toHaveCount(5);
  });

  test('makes every rendered demo view reachable and synchronized', async ({ page }) => {
    const hero = page.locator('[data-hero]');
    for (const view of views) {
      const tab = page.locator(`[role="tab"][data-view="${view}"]`);
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(hero).toHaveAttribute('data-view', view);
      await expect(page.locator(`[role="tabpanel"][data-panel="${view}"]`)).toBeVisible();
    }
  });

  test('supports roving keyboard tabs and stops after manual selection', async ({ page }) => {
    const board = page.locator('[data-hero]').getByRole('tab', { name: 'Board' });
    await board.focus();
    await board.press('ArrowRight');
    await expect(page.locator('[data-hero]').getByRole('tab', { name: 'Table' })).toBeFocused();
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'table');
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-autoplay', 'stopped-by-user');
    await page.locator('[data-hero]').getByRole('tab', { name: 'Table' }).press('End');
    await expect(page.locator('[data-hero]').getByRole('tab', { name: 'Workflows' })).toBeFocused();
  });

  test('keeps manual state changes available with reduced motion', async ({ page }) => {
    const toggle = page.locator('[data-autoplay-toggle]');
    await expect(toggle).toBeDisabled();
    await expect(toggle).toHaveAccessibleName('Automatic preview disabled by reduced motion');
    await page.locator('[data-hero]').getByRole('tab', { name: 'Calendar' }).click();
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'calendar');
  });

  test('uses a stable accessible heading while visual mode copy changes', async ({ page }) => {
    const heading = page.getByRole('heading', { level: 1 });
    const name =
      'Plan work clearly, collaborate with helpful agents, and automate repeatable routines.';
    await expect(heading).toHaveAccessibleName(name);
    await page.getByRole('radio', { name: 'Automate' }).click();
    await expect(page.locator('[data-title-mode="automate"]')).toBeVisible();
    await expect(heading).toHaveAccessibleName(name);
  });

  test('fits all nine views at all seven viewports without page-level overflow', async ({
    page,
  }) => {
    // 013-F: previously only the default view at four viewports was checked.
    for (const viewport of [
      { width: 1920, height: 1080 },
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 360, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      for (const view of views) {
        await page.locator(`[role="tab"][data-view="${view}"]`).click();
        await expect(page.locator(`[role="tabpanel"][data-panel="${view}"]`)).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${view} @${viewport.width}`).toBe(0);
      }
    }
  });

  test('013-F: keeps the active tab visible in the scrollable mobile tablist', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('[role="tab"][data-view="workflows"]').click();
    await page.getByRole('radio', { name: 'Automate' }).click();
    const inside = () =>
      page.evaluate(() => {
        const list = document
          .querySelector('[data-hero] [role="tablist"]')!
          .getBoundingClientRect();
        const tab = document.querySelector('[data-hero] [role="tab"][aria-selected="true"]')!;
        const box = tab.getBoundingClientRect();
        return box.left >= list.left - 1 && box.right <= list.right + 1;
      });
    await expect(page.locator('[data-hero] [role="tab"][aria-selected="true"]')).toHaveAttribute(
      'data-view',
      'delegation',
    );
    await expect.poll(inside).toBe(true);
  });

  test('shows the floating board options panel from 768 px only', async ({ page }) => {
    const panel = page.locator('[data-panel="board"] .board-options');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(panel).toBeVisible();
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(panel).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(panel).toBeHidden();
  });

  test('013-F: colours only the second title line with the line-2 role in every mode', async ({
    page,
  }) => {
    for (const mode of ['plan', 'collaborate', 'automate']) {
      await page.locator(`[role="radio"][data-mode="${mode}"]`).click();
      const lines = page.locator(`[data-title-mode="${mode}"] > span`);
      const first = await lines.nth(0).evaluate((node) => getComputedStyle(node).color);
      const second = await lines.nth(1).evaluate((node) => getComputedStyle(node).color);
      const primary = await page
        .getByRole('heading', { level: 1 })
        .evaluate((node) => getComputedStyle(node).color);
      expect(first, mode).toBe(primary);
      expect(second, mode).not.toBe(primary);
    }
  });

  test('keeps the first rotating term static under reduced motion', async ({ page }) => {
    await page.getByRole('radio', { name: 'Plan' }).click();
    const active = page.locator('[data-title-mode="plan"] [data-rotating-words] > .is-active');
    await expect(active).toHaveText('clarity.');
    await page.waitForTimeout(3300);
    await expect(active).toHaveText('clarity.');
  });

  test('keeps rapid mode changes in one consistent state', async ({ page }) => {
    for (const mode of ['Plan', 'Automate', 'Collaborate', 'Plan', 'Collaborate']) {
      await page.getByRole('radio', { name: mode }).click();
    }
    await expect(page.locator('[data-hero]')).toHaveAttribute('data-mode', 'collaborate');
    await expect(page.locator('.demo-panel:visible')).toHaveCount(1);
    await expect(
      page.locator('[data-hero] [role="tab"][aria-selected="true"]:visible'),
    ).toHaveCount(1);
  });

  test('has no automatically detectable violations across all demo views', async ({ page }) => {
    for (const view of views) {
      await page.locator(`[role="tab"][data-view="${view}"]`).click();
      const results = await new AxeBuilder({ page }).include('[data-hero]').analyze();
      expect(results.violations, view).toEqual([]);
    }
  });

  test('013-F: has no automatically detectable violations across all views on mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const view of views) {
      await page.locator(`[role="tab"][data-view="${view}"]`).click();
      const results = await new AxeBuilder({ page }).include('[data-hero]').analyze();
      expect(results.violations, view).toEqual([]);
    }
  });
});

test('advances automatically without real-time waiting', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'board');
  await page.clock.runFor(6700);
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'table');
});

test('honors the longer calendar dwell interval', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await pauseClock(page);
  await page.getByRole('radio', { name: 'Plan' }).click();
  await page.clock.runFor(19_700);
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'calendar');
  await page.clock.runFor(9_200);
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'calendar');
  await page.clock.runFor(500);
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-view', 'board');
});

test('pauses offscreen and resumes with remaining time', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-autoplay', 'paused-offscreen');
  const before = await page
    .locator('.demo-tab__progress')
    .first()
    .evaluate((node) => getComputedStyle(node).transform);
  await page.waitForTimeout(400);
  const paused = await page
    .locator('.demo-tab__progress')
    .first()
    .evaluate((node) => getComputedStyle(node).transform);
  expect(paused).toBe(before);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('[data-hero]')).toHaveAttribute('data-autoplay', 'running');
});

test('013-F: rotates H1 terms every ~3 s with a gliding slot and a stable heading name', async ({
  page,
}) => {
  await page.clock.install();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.getByRole('radio', { name: 'Plan' }).click();
  const slot = page.locator('[data-title-mode="plan"] [data-rotating-words]');
  const active = slot.locator(':scope > .is-active');
  await expect(active).toHaveText('clarity.');
  const widthBefore = await slot.evaluate((node) => node.style.width);
  await page.clock.runFor(3100);
  await expect(active).toHaveText('focus.');
  await expect(slot.locator(':scope > .is-leaving')).toHaveText('clarity.');
  await expect.poll(() => slot.evaluate((node) => node.style.width)).not.toBe(widthBefore);
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
    'Plan work clearly, collaborate with helpful agents, and automate repeatable routines.',
  );
  await page.clock.runFor(6000);
  await expect(active).toHaveText('clarity.');
});

test('013-F: an explicit pause survives a mode change and blocks automatic changes', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  const hero = page.locator('[data-hero]');
  await page.getByRole('button', { name: 'Pause automatic preview' }).click();
  await expect(hero).toHaveAttribute('data-autoplay', 'paused-by-user');
  await page.getByRole('radio', { name: 'Automate' }).click();
  await expect(hero).toHaveAttribute('data-autoplay', 'paused-by-user');
  await page.clock.runFor(14_000);
  await expect(hero).toHaveAttribute('data-view', 'delegation');
  await page.getByRole('button', { name: 'Play automatic preview' }).click();
  await page.clock.runFor(6_700);
  await expect(hero).toHaveAttribute('data-view', 'mentions');
});

test('013-F: cycles every mode without browser errors or external requests', async ({ page }) => {
  // 27 × runFor(9 600) replays every animation frame of the hero synchronously (Auftrag 017-A).
  test.slow();
  const errors: string[] = [];
  const external: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (!['127.0.0.1', 'localhost'].includes(hostname)) external.push(request.url());
  });
  await page.clock.install();
  await page.goto('/');
  await pauseClock(page);
  const hero = page.locator('[data-hero]');
  const seen = new Set<string>();
  for (const mode of ['Collaborate', 'Plan', 'Automate']) {
    await page.getByRole('radio', { name: mode }).click();
    for (let step = 0; step < 9; step += 1) {
      seen.add((await hero.getAttribute('data-view')) ?? '');
      await page.clock.runFor(9_600);
    }
  }
  expect([...seen].sort()).toEqual([...views].sort());
  await expect(page.locator('.demo-panel:visible')).toHaveCount(1);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('013-F: fades the hero text block and active panel in on load (AN-LOAD-03)', async ({
  page,
}) => {
  await page.goto('/');
  for (const selector of ['[data-hero-copy]', '[data-panel="board"]']) {
    const names = await page
      .locator(selector)
      .evaluate((node) =>
        node.getAnimations().map((animation) => (animation as CSSAnimation).animationName),
      );
    const hasClass = await page
      .locator(selector)
      .evaluate((node) => node.classList.contains('is-entering'));
    expect(hasClass || names.includes('hero-panel-in'), selector).toBe(true);
  }
});

test.describe('S7 hero particle field (A-CNV-01)', () => {
  // Auftrag 018: density, motion only in view, static seeded frame under reduced motion.
  const hash = (page: Page) =>
    page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-particles]')!;
      const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
      let sum = 0;
      for (let i = 3; i < data.length; i += 97) sum = (sum * 31 + data[i]!) >>> 0;
      return sum;
    });

  test('fills the hero by area, drifts in view and stops offscreen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const canvas = page.locator('[data-hero-particles]');
    await expect(canvas).toHaveAttribute('data-particle-count', '144');
    await expect(canvas).toHaveAttribute('aria-hidden', 'true');
    const first = await hash(page);
    await expect.poll(() => hash(page)).not.toBe(first);
    await page.evaluate(() => window.scrollTo(0, 3000));
    await page.waitForTimeout(300);
    const away = await hash(page);
    await page.waitForTimeout(400);
    expect(await hash(page)).toBe(away);
  });

  test('draws one static seeded frame under reduced motion and redraws on a theme switch', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('[data-hero-particles]')).toHaveAttribute(
      'data-particle-count',
      '39',
    );
    const still = await hash(page);
    await page.waitForTimeout(500);
    expect(await hash(page)).toBe(still);
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    // Same seeded layout after the redraw (the indigo token is theme-independent).
    expect(await hash(page)).toBe(still);
  });
});
