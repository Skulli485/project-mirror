import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Auftrag 017-B – S6: Mira illustrations (A-IMG-01…10), footer scene (A-CNV-12), social bot
// (A-CNV-13). Covers references and ids, theme mapping, in-view-only motion, reduced motion,
// pause controls, the social links and accessibility in representative animation states.

async function dismissConsent(page: Page) {
  await page.getByRole('button', { name: 'Decline' }).click();
}

/**
 * DL-088 (Auftrag 019): the bot yields wherever it would cover content. Tests of its own behaviour
 * (channels, lean, docking) therefore run at 1920 px, where the page leaves a free right margin.
 */
async function useWideViewport(page: Page) {
  await page.setViewportSize({ width: 1920, height: 900 });
}

/** Same rule as the controller: content boxes overlapping the bot box (6 px inset). */
function botOverlaps(page: Page) {
  return page.evaluate(() => {
    const bot = document.querySelector<HTMLElement>('[data-social-bot]');
    if (!bot) return [];
    const b = bot.getBoundingClientRect();
    const area = { l: b.left + 6, t: b.top + 6, r: b.right - 6, btm: b.bottom - 6 };
    const selector =
      'a[href],button,input,select,textarea,summary,[role="tab"],[tabindex="0"],h1,h2,h3,h4,h5,h6,p,li,dt,dd,th,td,blockquote,figcaption,pre,img,svg.art';
    return [...document.querySelectorAll(selector)]
      .filter((node) => !bot.contains(node))
      .filter((node) => {
        const r = node.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.height > 0 &&
          r.left < area.r &&
          area.l < r.right &&
          r.top < area.btm &&
          area.t < r.bottom &&
          node.checkVisibility({ visibilityProperty: true })
        );
      })
      .map((node) => `${node.tagName} ${(node.textContent ?? '').trim().slice(0, 30)}`);
  });
}

/** Running CSS keyframe animations (not hover/focus transitions) inside the given artwork. */
function runningIn(page: Page, selector: string) {
  return page.evaluate(
    (sel) =>
      document.getAnimations().filter((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return (
          animation instanceof CSSAnimation &&
          animation.playState === 'running' &&
          target instanceof Element &&
          target.closest(sel) !== null
        );
      }).length,
    selector,
  );
}

/**
 * DL-084 (Auftrag 018): the fixed bot never covers the footer scene. At the page end it is hidden,
 * inert and not animating; it must not overlap the scene and comes back when scrolling up.
 */
async function expectBotDocksAtFooter(page: Page) {
  const bot = page.locator('[data-social-bot]');
  const toggle = bot.locator('[data-art-toggle]');
  await expect(bot).toBeVisible();
  await expect(bot).not.toHaveAttribute('data-bot-docked');
  // Let the one-off entrance (bot-enter) finish; only the loops must stop when docked.
  await expect
    .poll(() =>
      bot.evaluate((node) =>
        node
          .getAnimations()
          .some(
            (a) =>
              a instanceof CSSAnimation &&
              a.playState === 'running' &&
              a.animationName === 'bot-enter',
          ),
      ),
    )
    .toBe(false);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(bot).toHaveAttribute('data-bot-docked', '');
  await expect(bot).toBeHidden();
  expect(await bot.evaluate((node) => (node as HTMLElement).inert)).toBe(true);
  expect(await runningIn(page, '[data-social-bot]')).toBe(0);
  // Not focusable while docked: focusing the pause button and tabbing never reaches the bot.
  await toggle.evaluate((node) => (node as HTMLElement).focus());
  expect(await toggle.evaluate((node) => document.activeElement === node)).toBe(false);
  await page.locator('[data-consent-open]').focus();
  for (let i = 0; i < 4; i += 1) {
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(() => Boolean(document.activeElement?.closest('[data-social-bot]'))),
    ).toBe(false);
  }
  // Already docked shortly before the footer arrives, so the scene is never covered.
  await page
    .locator('[data-section="footer"]')
    .evaluate((node) =>
      window.scrollTo(
        0,
        node.getBoundingClientRect().top + window.scrollY - window.innerHeight + 40,
      ),
    );
  await expect(bot).toHaveAttribute('data-bot-docked', '');
  // Back up the page: visible, focusable and animating again (unless motion is reduced). At the
  // top of a 1920 px page the bot has a free margin, so it does not yield there (DL-088).
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bot).not.toHaveAttribute('data-bot-docked');
  await expect(bot).toBeVisible();
  expect(await bot.evaluate((node) => (node as HTMLElement).inert)).toBe(false);
  return { bot, toggle };
}

test.describe('S6 illustrations', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
  });

  test('resolves every shared shape and keeps ids unique on the page', async ({ page }) => {
    const report = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      const missing = [...document.querySelectorAll('use')]
        .map((use) => use.getAttribute('href') ?? '')
        .filter((href) => !href.startsWith('#') || !document.getElementById(href.slice(1)));
      const uses = document.querySelectorAll('[data-art] use').length;
      const sprites = document.querySelectorAll('.art-sprite').length;
      return { duplicates, missing, uses, sprites };
    });
    expect(report.duplicates).toEqual([]);
    expect(report.missing).toEqual([]);
    expect(report.sprites).toBe(1);
    expect(report.uses).toBeGreaterThan(100);
  });

  test('maps the figure colours to the theme tokens', async ({ page }) => {
    const fill = () =>
      page
        .locator('[data-art="A-IMG-02"] .mira__body')
        .first()
        .evaluate((node) => getComputedStyle(node).fill);
    expect(await fill()).toBe('rgb(255, 255, 255)');
    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    expect(await fill()).toBe('rgb(26, 27, 30)');
    const stroke = await page
      .locator('[data-art="A-IMG-02"] .mira__limb')
      .first()
      .evaluate((node) => getComputedStyle(node).stroke);
    expect(stroke).toBe('rgb(247, 248, 248)');
  });

  test('animates artwork only while it is in view and replays a short vignette sequence', async ({
    page,
  }) => {
    const vignette = page.locator('[data-art="A-IMG-08"]');
    await expect(vignette).not.toHaveAttribute('data-art-active');
    expect(await runningIn(page, '[data-art="A-IMG-08"]')).toBe(0);
    await vignette.scrollIntoViewIfNeeded();
    await expect(vignette).toHaveAttribute('data-art-active', '');
    await expect.poll(() => runningIn(page, '[data-art="A-IMG-08"]')).toBeGreaterThan(0);
    // Every vignette animation is finite and ends within 5 s (WCAG 2.2.2 without a control).
    const longest = await page.evaluate(() =>
      Math.max(
        ...document
          .getAnimations()
          .filter((animation) => {
            const target = (animation.effect as KeyframeEffect | null)?.target;
            return target instanceof Element && target.closest('.mascot') !== null;
          })
          .map((animation) => Number(animation.effect?.getComputedTiming().endTime ?? Infinity)),
      ),
    );
    expect(longest).toBeLessThanOrEqual(5000);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(vignette).not.toHaveAttribute('data-art-active');
    expect(await runningIn(page, '[data-art="A-IMG-08"]')).toBe(0);
  });

  test('runs the footer scene in view and pauses it on request', async ({ page }) => {
    await dismissConsent(page);
    const scene = page.locator('[data-art="A-CNV-12"]');
    expect(await runningIn(page, '[data-art="A-CNV-12"]')).toBe(0);
    await scene.scrollIntoViewIfNeeded();
    await expect(scene).toHaveAttribute('data-art-active', '');
    await expect.poll(() => runningIn(page, '[data-art="A-CNV-12"]')).toBeGreaterThan(3);
    const toggle = scene.locator('[data-art-toggle]');
    await expect(toggle).toHaveAccessibleName('Pause train animation');
    await toggle.click();
    await expect(scene).toHaveAttribute('data-art-paused', '');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(scene.getByRole('button', { name: 'Resume train animation' })).toBeVisible();
    expect(await runningIn(page, '[data-art="A-CNV-12"]')).toBe(0);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => runningIn(page, '[data-art="A-CNV-12"]')).toBeGreaterThan(3);
  });

  test('shows the social bot with six unavailable channels once the consent notice is answered', async ({
    page,
  }) => {
    await useWideViewport(page);
    const bot = page.getByRole('complementary', { name: 'Project Mirror channels' });
    await expect(bot).toBeHidden();
    await dismissConsent(page);
    await expect(bot).toBeVisible();
    // DL-080 (Auftrag 018): no profiles exist, so the pennants must not pose as links.
    await expect(bot.getByRole('link')).toHaveCount(0);
    const channels = bot.locator('[data-unavailable]');
    await expect(channels).toHaveCount(6);
    for (const channel of await channels.all()) {
      await expect(channel).toHaveText(/\S+ \(not available yet\)/);
      expect(await channel.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe('none');
      expect(await channel.evaluate((node) => (node as HTMLElement).tabIndex)).toBe(-1);
    }
    expect(await bot.locator('a, [tabindex]').count()).toBe(0);
    await expect(bot.locator('svg').first()).toHaveAttribute('aria-hidden', 'true');
    expect(await bot.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe('none');
    await expect.poll(() => runningIn(page, '[data-social-bot]')).toBeGreaterThan(0);
    // The one-off entrance (bot-enter, 1.2 s delay + 0.6 s) is not a loop and ignores the pause.
    await expect
      .poll(() =>
        bot.evaluate((node) =>
          node
            .getAnimations()
            .some(
              (a) =>
                a instanceof CSSAnimation &&
                a.animationName === 'bot-enter' &&
                a.playState === 'running',
            ),
        ),
      )
      .toBe(false);
    await bot.getByRole('button', { name: 'Pause mascot animation' }).click();
    await expect(bot).toHaveAttribute('data-art-paused', '');
    expect(await runningIn(page, '[data-social-bot]')).toBe(0);
  });

  test('leans the social bot towards the mouse pointer', async ({ page }) => {
    await useWideViewport(page);
    await dismissConsent(page);
    await expect(page.locator('[data-social-bot]')).toBeVisible();
    const figure = page.locator('[data-bot-figure]');
    await page.mouse.move(20, 450);
    await expect.poll(() => figure.getAttribute('transform')).toMatch(/^rotate\(-[1-6](\.\d+)? /);
    const string = await page.locator('[data-bot-string]').getAttribute('d');
    expect(string).toMatch(/^M[\d.]+ [\d.]+Q/);
  });

  test('hides the social bot at the footer and restores it when scrolling back (DL-084)', async ({
    page,
  }) => {
    await useWideViewport(page);
    await dismissConsent(page);
    const { bot, toggle } = await expectBotDocksAtFooter(page);
    await expect(toggle).toBeVisible();
    await toggle.focus();
    await expect(toggle).toBeFocused();
    await expect.poll(() => runningIn(page, '[data-social-bot]')).toBeGreaterThan(0);
    // The fade is a short transition, never a jump in layout.
    expect(await bot.evaluate((node) => getComputedStyle(node).transitionProperty)).toContain(
      'opacity',
    );
    // The consent rule still applies on top: reopening the notice hides the bot anywhere.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.locator('[data-consent-open]').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(bot).not.toHaveAttribute('data-bot-docked');
    await expect(bot).toBeHidden();
    await dismissConsent(page);
    await expect(bot).toBeVisible();
  });

  test('never shows the social bot over content while scrolling the page (DL-088)', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await dismissConsent(page);
    const bot = page.locator('[data-social-bot]');
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    let yielded = 0;
    for (let y = 0; y < total; y += 450) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      // Return delay (250 ms) plus the 150 ms fade.
      await page.waitForTimeout(450);
      const shown = await bot.evaluate((node) => getComputedStyle(node).visibility === 'visible');
      if (shown) {
        expect(await botOverlaps(page), `y=${y}`).toEqual([]);
      } else {
        yielded += 1;
        expect(await bot.evaluate((node) => (node as HTMLElement).inert), `y=${y}`).toBe(true);
      }
    }
    expect(yielded).toBeGreaterThan(0);
  });

  test('yields the social bot to focused content below it and keeps its own focus (DL-088)', async ({
    page,
  }) => {
    await useWideViewport(page);
    await dismissConsent(page);
    const bot = page.locator('[data-social-bot]');
    await expect(bot).toBeVisible();
    // A focus target under the bot that is not in the content list: only focus can reveal it.
    await page.evaluate(() => {
      const box = document.querySelector('[data-social-bot]')!.getBoundingClientRect();
      const target = document.createElement('div');
      target.tabIndex = -1;
      target.id = 'focus-probe';
      target.style.cssText = `position:fixed;left:${box.left + 40}px;top:${box.top + 40}px;width:40px;height:40px`;
      document.body.append(target);
      target.focus();
    });
    await expect(bot).toHaveAttribute('data-bot-yield', '');
    await expect(bot).toBeHidden();
    expect(await bot.evaluate((node) => (node as HTMLElement).inert)).toBe(true);
    await page.evaluate(() => document.getElementById('focus-probe')!.remove());
    await page.evaluate(() => window.scrollBy(0, 1));
    await expect(bot).not.toHaveAttribute('data-bot-yield');
    await expect(bot).toBeVisible();
    // Keyboard focus on the bot's own pause button keeps it in place, even if content arrives.
    const toggle = bot.locator('[data-art-toggle]');
    await toggle.focus();
    await page.evaluate(() => {
      const box = document.querySelector('[data-social-bot]')!.getBoundingClientRect();
      const note = document.createElement('p');
      note.id = 'content-probe';
      note.textContent = 'Probe';
      note.style.cssText = `position:fixed;left:${box.left + 40}px;top:${box.top + 40}px`;
      document.querySelector('main')!.append(note);
    });
    await page.waitForTimeout(400);
    await expect(toggle).toBeFocused();
    await expect(bot).not.toHaveAttribute('data-bot-yield');
    // Focus leaves the bot: now it yields to the content below.
    await page.keyboard.press('Shift+Tab');
    await expect(bot).toHaveAttribute('data-bot-yield', '');
  });

  test('passes axe with artwork mid-animation in both themes', async ({ page }) => {
    // 2 themes × 4 positions; with animations running each axe scan takes ~10 s under tracing.
    test.setTimeout(180_000);
    await dismissConsent(page);
    for (const theme of ['light', 'dark'] as const) {
      if (theme === 'dark') {
        await page.getByRole('button', { name: /Switch to dark theme/i }).click();
        await expect(page.locator('html')).toHaveClass(/\bdark\b/);
      }
      for (const selector of ['.hero-cta', '.goal-demo', '.slip-rail', '.footer-scene']) {
        // Plain DOM scroll: Playwright's actionability wait never settles on moving artwork.
        await page
          .locator(selector)
          .first()
          .evaluate((node) => node.scrollIntoView({ block: 'center' }));
        await page.waitForTimeout(600);
        expect(
          await runningIn(page, '[data-art]'),
          `${theme} ${selector} animating`,
        ).toBeGreaterThan(0);
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations, `${theme} ${selector}`).toEqual([]);
      }
    }
  });
});

test.describe('S6 illustrations under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('keeps every artwork static, hides the pause controls and ignores the pointer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await dismissConsent(page);
    for (const selector of ['.hero-cta', '.import-stage', '.slip-rail', '.footer-scene']) {
      await page
        .locator(selector)
        .first()
        .evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(300);
      expect(await runningIn(page, '[data-art]'), selector).toBe(0);
    }
    await expect(page.locator('[data-art-toggle]:visible')).toHaveCount(0);
    await page.mouse.move(20, 450);
    await page.waitForTimeout(300);
    expect(await page.locator('[data-bot-figure]').getAttribute('transform')).toBeNull();
  });

  test('docks the social bot at the footer instantly, without a fade (DL-084)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.goto('/');
    await dismissConsent(page);
    const { bot } = await expectBotDocksAtFooter(page);
    const durations = await bot.evaluate((node) => getComputedStyle(node).transitionDuration);
    // The global reduce rule leaves 0.01 ms (1e-05s): no visible fade.
    expect(durations.split(',').every((value) => parseFloat(value) <= 0.001)).toBe(true);
  });
});

test.describe('S6 illustrations on small screens', () => {
  test('crops the footer scene without horizontal overflow and leaves out the social bot (DL-037)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await dismissConsent(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const scene = await page.locator('.footer-scene').boundingBox();
    expect(scene?.height).toBe(240);
    // No free margin next to full-width content: the bot is not shown and not focusable.
    for (const width of [390, 768, 1023]) {
      await page.setViewportSize({ width, height: 844 });
      const bot = page.locator('[data-social-bot]');
      await expect(bot, `${width}px`).toBeHidden();
      expect(await bot.evaluate((node) => getComputedStyle(node).display)).toBe('none');
      await bot.locator('[data-art-toggle]').evaluate((node) => (node as HTMLElement).focus());
      expect(
        await page.evaluate(() => Boolean(document.activeElement?.closest('[data-social-bot]'))),
      ).toBe(false);
    }
    expect(await runningIn(page, '[data-social-bot]')).toBe(0);
  });
});
