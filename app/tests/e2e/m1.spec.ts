import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('S1 foundation', () => {
  test('serves the homepage with local assets and no browser errors', async ({ page }) => {
    const errors: string[] = [];
    const externalRequests: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (!['127.0.0.1', 'localhost'].includes(url.hostname)) externalRequests.push(request.url());
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      'Plan work clearly, collaborate with helpful agents, and automate repeatable routines.',
    );
    await expect(page.getByRole('banner')).toHaveCSS('height', '65px');
    await expect(page.locator('html')).toHaveAttribute('data-theme-ready', 'true');
    expect(errors).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('uses the system theme by default and persists a manual selection', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);

    const toggle = page.getByRole('button', { name: /switch to light theme/i });
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/light/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('light');

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/light/);

    await page.getByRole('button', { name: /switch to dark theme/i }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).toHaveAttribute('data-theme-preference', 'system');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
  });

  test('keeps the measured header height across desktop and mobile layouts', async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      await page.goto('/');
      await expect(page.getByRole('banner')).toHaveCSS('height', '65px');
      await expect(page.locator('.announcement-tab')).toHaveCSS('min-height', '34px');
    }
  });

  test('opens and closes desktop flyouts with keyboard controls', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const features = page.getByRole('button', { name: 'Features', exact: true });
    await expect(features).toBeVisible();
    await features.focus();
    await expect(features).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menu', { name: 'Features' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(features).toHaveAttribute('aria-expanded', 'false');
  });

  test('uses the mobile navigation below 1280px and closes it with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden();
    const menuButton = page.locator('[data-mobile-menu-button]');
    await menuButton.click();
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('supports radiogroup arrow-key navigation in the hero skeleton', async ({ page }) => {
    await page.goto('/');
    const plan = page.getByRole('radio', { name: 'Plan' });
    const collaborate = page.getByRole('radio', { name: 'Collaborate' });

    await plan.focus();
    await page.keyboard.press('ArrowRight');
    await expect(collaborate).toHaveAttribute('aria-checked', 'true');
  });

  test('has no unintended horizontal overflow at representative viewports', async ({ page }) => {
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
      await page.goto('/');
      const sizes = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(sizes.scrollWidth, `${viewport.width}x${viewport.height}`).toBe(sizes.clientWidth);
    }
  });

  test('keeps desktop navigation labels and hero CTA labels on a single line', async ({ page }) => {
    const countLines = (selector: string) =>
      page.$$eval(selector, (elements) =>
        elements.map((element) => {
          const range = document.createRange();
          const bottoms: number[] = [];
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            if (!walker.currentNode.textContent?.trim()) continue;
            range.selectNodeContents(walker.currentNode);
            for (const rect of range.getClientRects())
              if (rect.width > 0) bottoms.push(rect.bottom);
          }
          bottoms.sort((a, b) => a - b);
          let lines = 0;
          let last = -Infinity;
          for (const bottom of bottoms) {
            if (bottom - last > 8) lines++;
            last = bottom;
          }
          return { text: element.textContent?.replace(/\s+/g, ' ').trim(), lines };
        }),
      );
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/');
      if (viewport.width >= 1280) {
        const nav = await countLines(
          '.desktop-nav > .nav-group > .nav-trigger, .desktop-nav > .nav-link',
        );
        expect(nav, `nav ${viewport.width}`).toHaveLength(6);
        for (const item of nav) expect(item.lines, `${item.text} @${viewport.width}`).toBe(1);
        const overflow = await page
          .locator('.desktop-nav')
          .evaluate((nav) => nav.scrollWidth - nav.clientWidth);
        expect(overflow, `nav overflow @${viewport.width}`).toBeLessThanOrEqual(0);
      }
      // 017-B: the primary CTA sits in .hero-cta (peeking mascot), so descendants, not children.
      const ctas = await countLines('.hero__actions .button');
      for (const cta of ctas) expect(cta.lines, `${cta.text} @${viewport.width}`).toBe(1);
      const tab = await countLines('.announcement-tab');
      expect(tab[0]?.lines, `announcement @${viewport.width}`).toBe(1);
    }
  });

  test('keeps the demo surface inside the hero content box on small screens', async ({ page }) => {
    for (const viewport of [
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const box = await page.locator('.hero-demo').boundingBox();
      const inset = viewport.width < 640 ? 20 : 32;
      expect(box?.x, `demo left @${viewport.width}`).toBe(inset);
      expect((box?.x ?? 0) + (box?.width ?? 0), `demo right @${viewport.width}`).toBe(
        viewport.width - inset,
      );
    }
  });

  test('opens flyouts by pointer and keyboard and returns focus on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const compare = page.getByRole('button', { name: 'Compare', exact: true });
    await compare.click();
    await expect(compare).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menu', { name: 'Compare' })).toBeVisible();

    // The sheet hangs 20 px left of its trigger, flush with the header line, above the announcement.
    const triggerBox = await compare.boundingBox();
    const sheetBox = await page.locator('#flyout-compare').boundingBox();
    expect(Math.round((sheetBox?.x ?? 0) - (triggerBox?.x ?? 0))).toBe(-20);
    expect(sheetBox?.y).toBe(64);
    await compare.click();
    await expect(compare).toHaveAttribute('aria-expanded', 'false');

    const features = page.getByRole('button', { name: 'Features', exact: true });
    await features.focus();
    // 013-F: the S2 sheet-open animation clips the sheet while it runs; hit-test the final layering.
    await expect(page.locator('#flyout-features')).toBeVisible();
    await page
      .locator('#flyout-features')
      .evaluate((sheet) => Promise.all(sheet.getAnimations().map((a) => a.finished)));
    const overlap = await page.evaluate(() => {
      const tab = document.querySelector('.announcement-tab')!.getBoundingClientRect();
      const sheet = document.getElementById('flyout-features')!.getBoundingClientRect();
      const x = Math.max(tab.left, sheet.left) + 4;
      const y = tab.top + tab.height / 2;
      if (x >= Math.min(tab.right, sheet.right)) return 'no-overlap';
      return document.elementFromPoint(x, y)?.closest('.flyout') ? 'flyout' : 'other';
    });
    expect(['flyout', 'no-overlap']).toContain(overlap);

    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowDown');
    await expect(features).toHaveAttribute('aria-expanded', 'true');
    const items = page.getByRole('menu', { name: 'Features' }).getByRole('menuitem');
    await expect(items.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(items.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(items.last()).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(features).toHaveAttribute('aria-expanded', 'false');
    await expect(features).toBeFocused();

    const resources = page.getByRole('button', { name: 'Resources', exact: true });
    await resources.focus();
    await expect(resources).toHaveAttribute('aria-expanded', 'true');
    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
    await expect(resources).toHaveAttribute('aria-expanded', 'false');
  });

  test('has no automatically detectable accessibility violations in S1', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});
