import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Auftrag 015 – S4 homepage interactions: testimonial carousel, Manage tabs, popovers, consent
// notice and the marquee pause control (ADR-013).

async function open(
  page: Page,
  {
    reducedMotion = 'reduce',
    colorScheme = 'light',
    consent = 'declined',
  }: {
    reducedMotion?: 'reduce' | 'no-preference';
    colorScheme?: 'light' | 'dark';
    consent?: 'declined' | 'accepted' | null;
  } = {},
) {
  if (consent) {
    await page.addInitScript((choice) => {
      localStorage.setItem(
        'mirror-consent',
        JSON.stringify({ version: 1, choice, savedAt: '2026-12-15T00:00:00.000Z' }),
      );
    }, consent);
  }
  await page.emulateMedia({ reducedMotion, colorScheme });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}

const manage = (page: Page) => page.locator('[data-section="manage"]');
const manageTab = (page: Page, name: string) => manage(page).getByRole('tab', { name });

test.describe('S4 testimonial carousel', () => {
  test('steps by the measured 1160 px at 1440 px, disables the edges and announces the range', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const track = page.getByRole('region', { name: 'Customer stories' });
    const prev = page.getByRole('button', { name: 'Previous stories' });
    const next = page.getByRole('button', { name: 'Next stories' });
    await next.scrollIntoViewIfNeeded();
    await expect(page.locator('[data-carousel]')).toHaveAttribute('data-carousel-ready', '');
    await expect(prev).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toHaveAttribute('aria-disabled', 'false');
    await expect(prev).toHaveAttribute('aria-controls', 'testimonial-track');

    await next.click();
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBe(1160);
    await expect(prev).toHaveAttribute('aria-disabled', 'false');
    await expect(page.locator('[data-carousel-status]')).toHaveText('Showing stories 3 to 4 of 6');

    await next.click();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    const atEnd = await track.evaluate((node) => node.scrollLeft);
    // aria-disabled buttons stay clickable for assistive technology but must not move the track.
    await next.dispatchEvent('click');
    await page.waitForTimeout(300);
    expect(await track.evaluate((node) => node.scrollLeft)).toBe(atEnd);
    await expect(page.locator('[data-carousel-status]')).toContainText('of 6');

    await prev.click();
    await prev.click();
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBe(0);
    await expect(prev).toHaveAttribute('aria-disabled', 'true');
  });

  test('operates by keyboard with a visible focus ring and follows native scrolling', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const track = page.getByRole('region', { name: 'Customer stories' });
    const next = page.getByRole('button', { name: 'Next stories' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBe(1160);
    await page.keyboard.press('Space');
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    // The disabled button keeps focus instead of dropping it to the document.
    await expect(next).toBeFocused();
    const ring = await next.evaluate((node) => getComputedStyle(node).outlineStyle);
    expect(ring).toBe('solid');

    // Native scrolling (touch, trackpad, arrow keys) updates the edge state as well.
    await track.evaluate((node) => node.scrollTo({ left: 0 }));
    await expect(page.getByRole('button', { name: 'Previous stories' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await track.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  });

  test('steps by one card on mobile, keeps cards inside the viewport and has no autoplay', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, { reducedMotion: 'no-preference' });
    const track = page.getByRole('region', { name: 'Customer stories' });
    await track.scrollIntoViewIfNeeded();
    const card = await page
      .locator('[data-carousel-item]')
      .first()
      .evaluate((node) => node.getBoundingClientRect().width);
    expect(card).toBeLessThanOrEqual(390 - 2 * 16);
    await page.waitForTimeout(2500);
    expect(await track.evaluate((node) => node.scrollLeft)).toBe(0);
    await page.getByRole('button', { name: 'Next stories' }).click();
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBeCloseTo(card + 20, 0);
    await expect(page.locator('[data-carousel-status]')).toHaveText('Showing story 2 of 6');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });
});

test.describe('S4 Manage tabs', () => {
  test('selects tabs by click and keyboard and keeps exactly one panel visible', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const section = manage(page);
    await expect(section).toHaveAttribute('data-manage-ready', '');
    const expectActive = async (id: string, heading: RegExp) => {
      await expect(section).toHaveAttribute('data-active-tab', id);
      await expect(section.getByRole('tab', { selected: true })).toHaveAttribute(
        'id',
        `manage-tab-${id}`,
      );
      await expect(section.getByRole('tabpanel')).toHaveCount(1);
      await expect(section.getByRole('tabpanel')).toHaveAttribute('id', `manage-panel-${id}`);
      await expect(section.getByRole('heading', { level: 3, name: heading })).toBeVisible();
      // Regression (015): no descendant of a hidden panel may become visible again.
      const leaking = await section.evaluate(
        (root) =>
          [...root.querySelectorAll('.manage-panel:not([data-active]) *')].filter(
            (node) => getComputedStyle(node).visibility === 'visible',
          ).length,
      );
      expect(leaking).toBe(0);
    };
    await expectActive('goals', /goals/);
    await manageTab(page, 'Cycles').click();
    await expectActive('cycles', /sprint/);
    await page.keyboard.press('ArrowRight');
    await expect(manageTab(page, 'Dashboards')).toBeFocused();
    await expectActive('dashboards', /dashboard/);
    await page.keyboard.press('End');
    await expectActive('roles', /who may do/);
    await page.keyboard.press('ArrowRight');
    await expectActive('goals', /goals/);
    await page.keyboard.press('ArrowLeft');
    await expectActive('roles', /who may do/);
    await page.keyboard.press('Home');
    await expect(manageTab(page, 'Goals')).toBeFocused();
    await expect(manageTab(page, 'Goals')).toHaveAttribute('tabindex', '0');
    await expect(manageTab(page, 'Roles')).toHaveAttribute('tabindex', '-1');
    // Tab moves from the tablist into the active panel, not through the other tabs.
    await page.keyboard.press('Tab');
    await expect(page.locator('#manage-panel-goals')).toBeFocused();
  });

  test('renders real charts and synthetic data in every area', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await manageTab(page, 'Cycles').click();
    await expect(page.locator('.cycles-board__col')).toHaveCount(4);
    // Auftrag 021 (DL-065/067): three cards in three columns, two in review (column totals 3/3/2/11).
    await expect(page.locator('.cycles-card')).toHaveCount(11);
    await expect(page.locator('.cycles-board__head small')).toHaveText(['3', '3', '2', '11']);
    await expect(page.locator('.cycles-dialog')).toBeVisible();
    await manageTab(page, 'Dashboards').click();
    await expect(page.locator('.dash-bars__created')).toHaveCount(12);
    await expect(page.locator('.dash-pulse li')).toHaveCount(28);
    await expect(page.locator('.dash-ring__svg circle')).toHaveCount(6);
    const heights = await page
      .locator('.dash-bars__created')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute('height'))));
    expect(new Set(heights.map((value) => Math.round(value))).size).toBeGreaterThan(3);
    await manageTab(page, 'Roles').click();
    await expect(page.locator('.roles-table__row')).toHaveCount(5);
    await expect(page.locator('.roles-matrix__box.is-on')).toHaveCount(9);
    for (const id of ['cycles', 'dashboards', 'roles']) {
      await expect(page.locator(`#${id}-caption`)).toHaveClass(/sr-only/);
      await expect(page.locator(`#manage-panel-${id} .manage-demo__frame`)).toHaveAttribute(
        'aria-hidden',
        'true',
      );
    }
    await expect(page.locator('[data-section="manage"] img')).toHaveCount(0);
  });

  test('switches tabs without shifting the content below', async ({ page }) => {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page);
      const below = page.locator('[data-section="deploy"]');
      const top = () => below.evaluate((node) => node.getBoundingClientRect().top + scrollY);
      const start = await top();
      for (const name of ['Cycles', 'Dashboards', 'Roles', 'Goals']) {
        await manageTab(page, name).click();
        expect(await top(), `${name} @${width}`).toBe(start);
      }
    }
  });

  test('autoplays every 6.5 s once visible, keeps the remaining time offscreen and stops on click', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.clock.install();
    await open(page, { reducedMotion: 'no-preference' });
    const section = manage(page);
    await expect(section).toHaveAttribute('data-autoplay', 'paused-offscreen');
    await page.clock.runFor(20_000);
    await expect(section).toHaveAttribute('data-active-tab', 'goals');

    await page.locator('.manage-panels').scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute('data-autoplay', 'running');
    await page.clock.runFor(4_000);
    await expect(section).toHaveAttribute('data-active-tab', 'goals');
    const progress = await manageTab(page, 'Goals').evaluate((node) =>
      Number(getComputedStyle(node).getPropertyValue('--progress')),
    );
    expect(progress).toBeGreaterThan(0.5);
    expect(progress).toBeLessThan(0.7);

    // The clock also advances in real time, so the remaining time is read, not assumed.
    const progressOf = () =>
      manageTab(page, 'Goals').evaluate((node) =>
        Number(getComputedStyle(node).getPropertyValue('--progress')),
      );
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(section).toHaveAttribute('data-autoplay', 'paused-offscreen');
    const paused = await progressOf();
    await page.clock.runFor(10_000);
    expect(await progressOf()).toBe(paused);
    await page.locator('.manage-panels').scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute('data-autoplay', 'running');
    await expect(section).toHaveAttribute('data-active-tab', 'goals');
    const resumed = await progressOf();
    expect(resumed).toBeGreaterThanOrEqual(paused);
    expect(resumed).toBeLessThan(paused + 0.1);
    await page.clock.runFor(Math.ceil((1 - resumed) * 6_500) + 400);
    await expect(section).toHaveAttribute('data-active-tab', 'cycles');
    await page.clock.runFor(6_600);
    await expect(section).toHaveAttribute('data-active-tab', 'dashboards');
    // Hover does not pause (MEASURED).
    await page.locator('#manage-panel-dashboards .manage-demo__frame').hover();
    await page.clock.runFor(6_600);
    await expect(section).toHaveAttribute('data-active-tab', 'roles');

    await manageTab(page, 'Cycles').click();
    await expect(section).toHaveAttribute('data-autoplay', 'stopped-by-user');
    await page.clock.runFor(20_000);
    await expect(section).toHaveAttribute('data-active-tab', 'cycles');
  });

  test('offers an explicit pause that survives selection and resumes on request', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.clock.install();
    await open(page, { reducedMotion: 'no-preference' });
    const section = manage(page);
    await page.locator('.manage-panels').scrollIntoViewIfNeeded();
    const pause = section.getByRole('button', { name: 'Pause automatic tab rotation' });
    await pause.click();
    await expect(section).toHaveAttribute('data-autoplay', 'paused-by-user');
    await page.clock.runFor(14_000);
    await expect(section).toHaveAttribute('data-active-tab', 'goals');
    await manageTab(page, 'Roles').click();
    await expect(section).toHaveAttribute('data-autoplay', 'paused-by-user');
    await section.getByRole('button', { name: 'Resume automatic tab rotation' }).click();
    await expect(section).toHaveAttribute('data-autoplay', 'running');
    await page.clock.runFor(6_600);
    await expect(section).toHaveAttribute('data-active-tab', 'goals');
  });

  test('disables autoplay, fade and the pause control under reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.clock.install();
    await open(page);
    const section = manage(page);
    await page.locator('.manage-panels').scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute('data-autoplay', 'disabled');
    await expect(section.locator('[data-manage-autoplay]')).toBeHidden();
    await page.clock.runFor(20_000);
    await expect(section).toHaveAttribute('data-active-tab', 'goals');
    await manageTab(page, 'Dashboards').click();
    const animations = await page
      .locator('#manage-panel-dashboards')
      .evaluate((node) => node.getAnimations().length);
    expect(animations).toBe(0);
  });

  test('fades the new panel in with the measured 340 ms tab-fade when motion is allowed', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { reducedMotion: 'no-preference' });
    await manageTab(page, 'Roles').click();
    const timing = await page.locator('#manage-panel-roles').evaluate((node) => {
      const animation = node.getAnimations()[0] as CSSAnimation | undefined;
      return { name: animation?.animationName, duration: animation?.effect?.getTiming().duration };
    });
    expect(timing).toEqual({ name: 'hero-panel-in', duration: 340 });
  });
});

test.describe('S4 popovers', () => {
  test('opens the "more" popover by click, keyboard and hover; Escape and outside click close it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const trigger = page.getByRole('button', { name: '5 more runners' });
    const panel = page.locator('#agents-more-panel');
    await trigger.scrollIntoViewIfNeeded();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-controls', (await panel.getAttribute('id'))!);

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel.locator('li')).toHaveCount(5);
    const [triggerBox, panelBox] = [await trigger.boundingBox(), await panel.boundingBox()];
    expect(panelBox!.y).toBeGreaterThan(triggerBox!.y + triggerBox!.height);
    expect(panelBox!.x + panelBox!.width).toBeLessThanOrEqual(1440 - 12);
    await page.mouse.click(10, 10);
    await expect(panel).toBeHidden();

    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Space');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Shift+Tab');
    await expect(panel).toBeHidden();

    await trigger.hover();
    await expect(panel).toBeVisible();
    await panel.hover();
    await expect(panel).toBeVisible();
    await page.mouse.move(10, 10);
    await expect(panel).toBeHidden();
  });

  test('explains goal health in a popover and allows only one open popover', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    const health = page.getByRole('button', { name: /At risk · 14\/22/ });
    await health.click();
    const panel = page.getByRole('group', { name: 'How goal health is calculated' });
    await expect(panel).toContainText('64 % of the issues are done after 85 % of the time');
    await expect(panel.locator('dt')).toHaveText(['On track', 'At risk', 'Off track']);
    await page.getByRole('button', { name: '5 more runners' }).click();
    await expect(panel).toBeHidden();
    await expect(page.getByRole('group', { name: 'More runners' })).toBeVisible();
  });

  test('keeps open popovers inside the viewport on mobile in both themes', async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.setViewportSize({ width: 360, height: 800 });
      await open(page, { colorScheme });
      for (const [name, group] of [
        ['5 more runners', 'More runners'],
        [/At risk · 14\/22/, 'How goal health is calculated'],
      ] as const) {
        const trigger = page.getByRole('button', { name });
        await trigger.scrollIntoViewIfNeeded();
        await trigger.click();
        const box = await page.getByRole('group', { name: group }).boundingBox();
        expect(box!.x, `${group} ${colorScheme}`).toBeGreaterThanOrEqual(11);
        expect(box!.x + box!.width, `${group} ${colorScheme}`).toBeLessThanOrEqual(360 - 11);
        await page.keyboard.press('Escape');
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
    }
  });
});

test.describe('S4 consent notice', () => {
  test('appears on a first visit without taking focus, stores the answer locally and stays away', async ({
    page,
  }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { consent: null });
    const notice = page.getByRole('dialog', { name: 'Cookies and tracking' });
    await expect(notice).toBeVisible();
    await expect(notice).toHaveAttribute('aria-modal', 'false');
    await expect(notice).toContainText('No cookies, analytics or ads');
    await expect(notice).not.toContainText('Current answer');
    expect(await notice.evaluate((node) => node.contains(document.activeElement))).toBe(false);
    const box = await notice.boundingBox();
    expect(box!.width).toBe(448);
    expect(1440 - (box!.x + box!.width)).toBe(16);
    const before = requests.length;

    await notice.getByRole('button', { name: 'Decline' }).click();
    await expect(notice).toBeHidden();
    // Auftrag 018: answering the first-visit notice must not jump to the footer opener.
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await page.evaluate(() => document.activeElement?.closest('footer') ?? null)).toBeNull();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mirror-consent')!));
    expect(stored).toMatchObject({ version: 1, choice: 'declined' });
    expect(await page.context().cookies()).toEqual([]);
    expect(requests.length).toBe(before);

    await page.reload();
    await expect(notice).toBeHidden();
  });

  test('reopens from the footer, moves focus in, closes on Escape and returns focus', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { consent: 'accepted' });
    const settings = page.getByRole('button', { name: 'Cookie settings' });
    const notice = page.getByRole('dialog', { name: 'Cookies and tracking' });
    await expect(notice).toBeHidden();
    await expect(settings).toHaveAttribute('aria-controls', 'cookie-notice');
    await settings.focus();
    await page.keyboard.press('Enter');
    await expect(notice).toBeVisible();
    await expect(settings).toHaveAttribute('aria-expanded', 'true');
    await expect(notice).toContainText('Current answer: accepted.');
    await expect(notice.getByRole('button', { name: 'Decline' })).toBeFocused();
    // Not modal: Tab can leave the notice.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    expect(await notice.evaluate((node) => node.contains(document.activeElement))).toBe(false);
    await notice.getByRole('button', { name: 'Accept' }).focus();
    await page.keyboard.press('Escape');
    await expect(notice).toBeHidden();
    await expect(settings).toBeFocused();
    await expect(settings).toHaveAttribute('aria-expanded', 'false');

    await settings.click();
    await expect(notice).toBeVisible();
    await page.mouse.click(400, 200);
    await expect(notice).toBeHidden();
    await settings.click();
    await notice.getByRole('button', { name: 'Decline' }).click();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mirror-consent')!));
    expect(stored.choice).toBe('declined');
  });

  test('spans the width on mobile and passes axe while open in both themes', async ({ page }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.setViewportSize({ width: 390, height: 844 });
      await open(page, { consent: null, colorScheme });
      const box = await page.getByRole('dialog', { name: 'Cookies and tracking' }).boundingBox();
      expect(box!.x).toBe(12);
      expect(box!.width).toBe(390 - 24);
      const results = await new AxeBuilder({ page }).include('#cookie-notice').analyze();
      expect(results.violations.map((violation) => violation.id)).toEqual([]);
    }
  });
});

test.describe('S4 marquee pause (ADR-013)', () => {
  test('pauses each marquee until resumed, independent of hover and focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { reducedMotion: 'no-preference' });
    const playState = (selector: string) =>
      page
        .locator(`${selector} .marquee__track`)
        .evaluate((node) => node.getAnimations()[0]?.playState);
    const pause = page.getByRole('button', { name: 'Pause scrolling language list' });
    await pause.scrollIntoViewIfNeeded();
    await expect(pause).toHaveAttribute('title', 'Pause scrolling language list');
    await pause.click();
    const resume = page.getByRole('button', { name: 'Resume scrolling language list' });
    await expect(resume).toBeFocused();
    await expect.poll(() => playState('.marquee--languages')).toBe('paused');
    // Leaving the band with pointer and focus does not resume an explicit pause.
    await page.mouse.move(5, 5);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(300);
    expect(await playState('.marquee--languages')).toBe('paused');
    // The other marquee keeps running. Auftrag 016 (S5): offscreen marquees pause automatically,
    // so the changelog band is checked while it is in view and must not carry a manual pause.
    const otherShell = page
      .locator('[data-marquee-shell]')
      .filter({ has: page.locator('.marquee--changelog') });
    await expect(otherShell).not.toHaveAttribute('data-paused');
    await otherShell.scrollIntoViewIfNeeded();
    await expect.poll(() => playState('.marquee--changelog')).toBe('running');
    expect(await playState('.marquee--languages')).toBe('paused');
    await resume.click();
    await page.mouse.move(5, 5);
    await expect.poll(() => playState('.marquee--languages')).toBe('running');

    const changelog = page.getByRole('button', { name: 'Pause scrolling release changes' });
    await changelog.scrollIntoViewIfNeeded();
    await changelog.focus();
    await page.keyboard.press('Space');
    await expect(
      page.getByRole('button', { name: 'Resume scrolling release changes' }),
    ).toBeVisible();
    await expect.poll(() => playState('.marquee--changelog')).toBe('paused');
  });

  test('keeps hover pause and hides the control under reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page);
    await expect(page.locator('[data-marquee-toggle]')).toHaveCount(2);
    for (const toggle of await page.locator('[data-marquee-toggle]').all()) {
      await expect(toggle).toBeHidden();
    }
    await open(page, { reducedMotion: 'no-preference' });
    const languages = page.locator('.marquee--languages');
    await languages.scrollIntoViewIfNeeded();
    await languages.hover();
    await expect
      .poll(() =>
        languages.locator('.marquee__track').evaluate((node) => node.getAnimations()[0]?.playState),
      )
      .toBe('paused');
  });
});

test.describe('S4 quality gates', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const width of [1440, 768, 390]) {
      test(`has no axe violations with every manage tab and popover state (${colorScheme}, ${width})`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await open(page, { colorScheme });
        for (const name of ['Goals', 'Cycles', 'Dashboards', 'Roles']) {
          await manageTab(page, name).click();
          const results = await new AxeBuilder({ page })
            .include('[data-section="manage"]')
            .analyze();
          expect(
            results.violations.map((violation) => `${name}: ${violation.id}`),
            `${colorScheme} ${width}`,
          ).toEqual([]);
        }
        await page.getByRole('button', { name: '5 more runners' }).click();
        await page.getByRole('button', { name: 'Next stories' }).click();
        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations.map((violation) => violation.id)).toEqual([]);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ),
        ).toBe(0);
      });
    }
  }

  test('runs every interaction with motion enabled without browser errors or external requests', async ({
    page,
  }) => {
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
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, { reducedMotion: 'no-preference', consent: null });
    await page.getByRole('button', { name: 'Accept' }).click();
    await page.getByRole('button', { name: 'Pause scrolling language list' }).click();
    await page.getByRole('button', { name: 'Next stories' }).click();
    await page.getByRole('button', { name: '5 more runners' }).click();
    for (const name of ['Cycles', 'Dashboards', 'Roles', 'Goals']) {
      await manageTab(page, name).click();
    }
    await page.getByRole('button', { name: /At risk · 14\/22/ }).click();
    await page.getByRole('button', { name: 'Cookie settings' }).click();
    await page.keyboard.press('Escape');
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
});
