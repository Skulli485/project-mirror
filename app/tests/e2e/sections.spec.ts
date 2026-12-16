import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Auftrag 014 – S3 homepage sections S03–S13.
const sections = [
  'languages',
  'import',
  'teams',
  'developers',
  'agents',
  'user-quote',
  'who',
  'manage',
  'deploy',
  'reviews',
  'changelog',
  'footer',
];
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

async function openWith(
  page: Page,
  reducedMotion: 'reduce' | 'no-preference',
  colorScheme: 'light' | 'dark' = 'light',
) {
  await page.emulateMedia({ reducedMotion, colorScheme });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
}

test.describe('S3 homepage sections – structure and semantics', () => {
  test.beforeEach(async ({ page }) => openWith(page, 'reduce'));

  test('renders every S3 section once, in reference order, after the intact hero', async ({
    page,
  }) => {
    const order = await page
      .locator('[data-section]')
      .evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.section));
    expect(order).toEqual(sections);
    await expect(page.locator('[data-hero]')).toHaveCount(1);
    const heroBeforeSections = await page.evaluate(() => {
      const hero = document.querySelector('[data-hero]');
      const first = document.querySelector('[data-section]');
      return Boolean(
        hero && first && hero.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
    expect(heroBeforeSections).toBe(true);
  });

  test('uses one main landmark for the content and a contentinfo footer outside it', async ({
    page,
  }) => {
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('main#main-content [data-hero]')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(page.locator('main footer')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Footer' })).toBeVisible();
  });

  test('labels every section by its own heading and keeps heading levels without gaps', async ({
    page,
  }) => {
    for (const section of sections.filter((name) => name !== 'footer')) {
      const region = page.locator(`[data-section="${section}"]`);
      const labelId = await region.getAttribute('aria-labelledby');
      expect(labelId, section).toBeTruthy();
      await expect(page.locator(`#${labelId}`), section).toHaveCount(1);
      expect(await page.locator(`#${labelId}`).evaluate((node) => node.tagName), section).toBe(
        'H2',
      );
    }
    const levels = await page
      .locator('h1, h2, h3, h4, h5, h6')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    for (let index = 1; index < levels.length; index += 1) {
      expect(
        (levels[index] ?? 0) - (levels[index - 1] ?? 0),
        `heading #${index}`,
      ).toBeLessThanOrEqual(1);
    }
  });

  test('renders section kickers as text, not as headings', async ({ page }) => {
    const kickers = page.locator('[data-section] .eyebrow');
    expect(await kickers.count()).toBeGreaterThanOrEqual(7);
    const tags = await kickers.evaluateAll((nodes) => nodes.map((node) => node.tagName));
    expect(new Set(tags)).toEqual(new Set(['P']));
  });

  test('shows no internal slice, component or asset identifiers in visible copy', async ({
    page,
  }) => {
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(
      /\bS\d{1,2}\b|\bslice\b|ILL-00|\b[CA]-[A-Z]{2,6}-\d+\b|\[PLATZHALTER\]/i,
    );
  });

  // Auftrag 017-B (S6): the labelled placeholders of S3 are replaced by the Mira artwork. The same
  // behavioural requirements still hold: decorative, hidden from assistive technology, no pointer
  // input, vignettes from 1024 px only, the closing scene on every viewport.
  test('renders the Mira artwork decoratively in place of the former placeholders', async ({
    page,
  }) => {
    await expect(page.locator('[data-placeholder]')).toHaveCount(0);
    const assets = await page
      .locator('[data-art]')
      .evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.art));
    expect(assets).toEqual([
      'A-IMG-01',
      'A-IMG-02',
      'A-IMG-03',
      'A-IMG-04',
      'A-IMG-05',
      'A-IMG-06',
      'A-IMG-07',
      'A-IMG-08',
      'A-IMG-09',
      'A-IMG-10',
      'A-CNV-12',
      'A-CNV-13',
    ]);
    for (const vignette of await page.locator('.mascot').all()) {
      await expect(vignette).toHaveAttribute('aria-hidden', 'true');
      expect(await vignette.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe('none');
    }
    await expect(page.locator('.footer-scene > svg')).toHaveAttribute('aria-hidden', 'true');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('.mascot:visible')).toHaveCount(10);
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.mascot:visible')).toHaveCount(0);
    await expect(page.locator('[data-art="A-CNV-12"]')).toBeVisible();
  });

  test('provides synthetic, structured content for lists, comparisons and releases', async ({
    page,
  }) => {
    await expect(page.locator('[data-section="who"] .slip')).toHaveCount(6);
    await expect(page.locator('[data-section="who"] .slip dl dt')).toHaveCount(12);
    await expect(page.locator('[data-section="agents"] dl')).toHaveCount(2);
    await expect(page.locator('[data-section="agents"] dl > div')).toHaveCount(12);
    await expect(page.locator('[data-section="deploy"] .deploy-row')).toHaveCount(5);
    await expect(page.locator('[data-section="deploy"] .deploy-row__badge')).toHaveText([
      'Hosted',
      'Recommended',
    ]);
    await expect(page.locator('[data-section="reviews"] .review')).toHaveCount(3);
    await expect(page.locator('[data-section="changelog"] ol.release-list > li')).toHaveCount(4);
    await expect(page.locator('[data-section="changelog"] time').first()).toHaveAttribute(
      'datetime',
      '2026-12-07',
    );
    await expect(page.locator('[data-section="developers"] pre.code-block')).toHaveCount(2);
    await expect(page.locator('.footer-links__col')).toHaveCount(5);
    // Auftrag 015 (S4): "Cookie settings" became a button that reopens the local consent notice.
    await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeVisible();
  });

  test('exposes the burnup chart as one labelled image with axis labels', async ({ page }) => {
    const chart = page.locator('[data-section="manage"] svg[role="img"]');
    await expect(chart).toHaveCount(1);
    await expect(chart.locator('title')).toContainText('Burnup chart');
    await expect(page.locator('.burnup__x')).toHaveText(['Sep 1', 'Oct 1', 'Nov 1', 'Dec 1']);
    await expect(page.locator('.burnup__marker')).toHaveText(['Today', 'Target']);
  });

  // Auftrag 015 (S4) replaces the S3 interim assertion "static list without fake tab controls":
  // the four areas are now real tabs, each controlling exactly one labelled panel.
  test('renders the manage areas as four tabs, each controlling one labelled panel', async ({
    page,
  }) => {
    const tabs = page.locator('[data-section="manage"] .manage-tabs');
    await expect(tabs).toHaveAttribute('role', 'tablist');
    await expect(tabs.locator('li')).toHaveCount(4);
    await expect(tabs.getByRole('tab')).toHaveText(['Goals', 'Cycles', 'Dashboards', 'Roles']);
    await expect(tabs.locator('a')).toHaveCount(0);
    await expect(tabs.getByRole('tab', { selected: true })).toHaveText('Goals');
    for (const tab of await tabs.getByRole('tab').all()) {
      const panel = page.locator(`#${await tab.getAttribute('aria-controls')}`);
      await expect(panel).toHaveAttribute('role', 'tabpanel');
      await expect(panel).toHaveAttribute('aria-labelledby', (await tab.getAttribute('id'))!);
    }
  });
});

test.describe('S3 homepage sections – interactions and motion', () => {
  test('duplicates marquee content for the loop and hides the copy from assistive technology', async ({
    page,
  }) => {
    await openWith(page, 'reduce');
    for (const marquee of await page.locator('[data-marquee]').all()) {
      const lists = marquee.locator('ul');
      await expect(lists).toHaveCount(2);
      await expect(lists.nth(1)).toHaveAttribute('aria-hidden', 'true');
      const [first, copy] = await lists.evaluateAll((nodes) =>
        nodes.map((node) => node.textContent),
      );
      expect(copy).toBe(first);
      await expect(marquee.locator('a, button, [tabindex]')).toHaveCount(0);
    }
  });

  test('runs both marquees at their token durations and pauses them on hover', async ({ page }) => {
    await openWith(page, 'no-preference');
    const durations = await page
      .locator('.marquee__track')
      .evaluateAll((nodes) =>
        nodes.map((node) =>
          node.getAnimations().map((animation) => animation.effect?.getTiming().duration),
        ),
      );
    expect(durations).toEqual([[40_000], [96_000]]);
    const languages = page.locator('.marquee--languages');
    await languages.scrollIntoViewIfNeeded();
    await languages.hover();
    await expect
      .poll(() =>
        languages.locator('.marquee__track').evaluate((node) => node.getAnimations()[0]?.playState),
      )
      .toBe('paused');
  });

  test('stops marquees and scroll reveals under reduced motion and shows the end state', async ({
    page,
  }) => {
    await openWith(page, 'reduce');
    const state = await page.locator('.reveal, .marquee__track').evaluateAll((nodes) =>
      nodes.map((node) => ({
        animations: node.getAnimations().length,
        opacity: getComputedStyle(node).opacity,
      })),
    );
    expect(state.length).toBeGreaterThan(20);
    for (const entry of state) expect(entry).toEqual({ animations: 0, opacity: '1' });
  });

  test('reveals sections on scroll with the measured view-timeline range and reverses on scroll back', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, 'no-preference');
    const target = page.locator('[data-section="deploy"] .deploy__intro');
    const setup = await target.evaluate((node) => {
      const animation = node.getAnimations()[0] as CSSAnimation | undefined;
      return {
        name: animation?.animationName,
        timeline: animation?.timeline?.constructor.name,
        opacity: getComputedStyle(node).opacity,
      };
    });
    // DL-069 (Auftrag 017-A): the fade starts at the measured readable minimum, not at 0.
    expect(setup).toEqual({ name: 'reveal-rise', timeline: 'ViewTimeline', opacity: '0.96' });
    const style = await target.evaluate((node) => {
      const computed = getComputedStyle(node);
      return { start: computed.animationRangeStart, end: computed.animationRangeEnd };
    });
    // Chromium serialises the default offset "entry 0%" canonically as "entry".
    expect(style.start).toMatch(/^entry( 0%)?$/);
    expect(style.end).toBe('cover 20%');

    await target.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await expect.poll(() => target.evaluate((node) => getComputedStyle(node).opacity)).toBe('1');
    // End keyframe = identity transform (serialised as matrix(1, 0, 0, 1, 0, 0) while the animation fills).
    await expect
      .poll(() => target.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m42))
      .toBe(0);

    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => target.evaluate((node) => getComputedStyle(node).opacity)).toBe('0.96');
  });

  test('makes the testimonial track a focusable scroll region operable by keyboard', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, 'reduce');
    const track = page.getByRole('region', { name: 'Customer stories' });
    await track.scrollIntoViewIfNeeded();
    await track.focus();
    await expect(track).toBeFocused();
    // The first card starts aligned with the content column (no snap offset on load).
    const before = await track.evaluate((node) => node.scrollLeft);
    expect(before).toBe(0);
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBeGreaterThan(before);
  });

  test('nudges the deploy row arrow on hover and on keyboard focus', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openWith(page, 'no-preference');
    const row = page.locator('.deploy-row').first();
    const arrowX = () =>
      row
        .locator('.deploy-row__arrow')
        .evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41);
    await row.scrollIntoViewIfNeeded();
    expect(await arrowX()).toBe(0);
    await row.hover();
    await expect.poll(arrowX).toBeGreaterThan(0);
    await page.mouse.move(0, 0);
    await expect.poll(arrowX).toBe(0);
    await row.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(row).toBeFocused();
    await expect.poll(arrowX).toBeGreaterThan(0);
  });
});

test.describe('S3 homepage sections – responsive layout and themes', () => {
  test('has no page overflow and no clipped section text at all seven viewports', async ({
    page,
  }) => {
    await openWith(page, 'reduce');
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `page @${viewport.width}`).toBe(0);
      const clipped = await page.evaluate(() => {
        const excluded =
          '.marquee, .testimonial-track, .code-block, .import-mock, [aria-hidden="true"]';
        return [
          ...document.querySelectorAll(
            '[data-section] :is(h2, h3, p, dt, dd, li, a, code, strong, small, time)',
          ),
        ]
          .filter((node) => !node.closest(excluded))
          .filter((node) => {
            const rect = node.getBoundingClientRect();
            if (!rect.width || !rect.height) return false;
            return rect.left < -1 || rect.right > document.documentElement.clientWidth + 1;
          })
          .map(
            (node) => `${node.tagName}.${node.className}: ${node.textContent?.trim().slice(0, 30)}`,
          );
      });
      expect(clipped, `clipped @${viewport.width}`).toEqual([]);
    }
  });

  test('switches section heads, footer columns and slip grid at the measured breakpoints', async ({
    page,
  }) => {
    await openWith(page, 'reduce');
    const columns = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
    const expectations = [
      { width: 1440, head: 2, footer: 5, slips: 6, deploy: 2 },
      { width: 1024, head: 2, footer: 5, slips: 6, deploy: 2 },
      { width: 768, head: 1, footer: 3, slips: 3, deploy: 1 },
      { width: 390, head: 1, footer: 2, slips: 2, deploy: 1 },
    ];
    for (const expected of expectations) {
      await page.setViewportSize({ width: expected.width, height: 900 });
      expect(await columns('.section-head'), `head @${expected.width}`).toBe(expected.head);
      expect(await columns('.footer-links'), `footer @${expected.width}`).toBe(expected.footer);
      expect(await columns('.slip-rail__list'), `slips @${expected.width}`).toBe(expected.slips);
      expect(await columns('.deploy'), `deploy @${expected.width}`).toBe(expected.deploy);
    }
  });

  test('separates the two code cards and the two agent columns with a hairline from 768 px', async ({
    page,
  }) => {
    await openWith(page, 'reduce');
    const border = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((node) => getComputedStyle(node).borderRightStyle);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await border('.code-card')).toBe('solid');
    expect(await border('.agent-compare__col')).toBe('solid');
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await border('.code-card')).toBe('none');
  });

  test('replaces the import mockup by a step list below 640 px', async ({ page }) => {
    await openWith(page, 'reduce');
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.import-mock')).toBeHidden();
    await expect(page.locator('.import-steps')).toBeVisible();
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('.import-mock')).toBeVisible();
    await expect(page.locator('.import-steps')).toBeHidden();
  });

  test('keeps the manage tab track on one line on small screens', async ({ page }) => {
    await openWith(page, 'reduce');
    for (const width of [360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const tops = await page
        .locator('.manage-tabs li')
        .evaluateAll(
          (nodes) =>
            new Set(nodes.map((node) => Math.round(node.getBoundingClientRect().top))).size,
        );
      expect(tops, `rows @${width}`).toBe(1);
    }
  });

  test('applies theme tokens to sections and keeps code and paper surfaces fixed', async ({
    page,
  }) => {
    const read = () =>
      page.evaluate(() => ({
        band: getComputedStyle(document.querySelector('.section--developers')!).backgroundColor,
        title: getComputedStyle(document.querySelector('#deploy-title')!).color,
        code: getComputedStyle(document.querySelector('.code-block')!).backgroundColor,
        slip: getComputedStyle(document.querySelector('.slip')!).backgroundColor,
        footer: getComputedStyle(document.querySelector('.footer-links a')!).color,
      }));
    await openWith(page, 'reduce', 'light');
    const light = await read();
    await openWith(page, 'reduce', 'dark');
    await expect(page.locator('html')).toHaveClass(/dark/);
    const dark = await read();
    expect(dark.title).not.toBe(light.title);
    expect(dark.band).not.toBe(light.band);
    expect(dark.footer).not.toBe(light.footer);
    expect(light.code).toBe('rgb(13, 14, 17)');
    expect(dark.code).toBe('rgb(13, 14, 17)');
    expect(dark.slip).toBe(light.slip);
  });
});

test.describe('S3 homepage sections – quality gates', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      test(`has no automatically detectable violations on the full page (${colorScheme}, ${viewport.width})`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await openWith(page, 'reduce', colorScheme);
        const results = await new AxeBuilder({ page }).analyze();
        expect(
          results.violations.map((violation) => `${violation.id}: ${violation.nodes.length}`),
        ).toEqual([]);
      });
    }
  }

  test('scrolls the whole page with motion enabled without browser errors or external requests', async ({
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
    await openWith(page, 'no-preference');
    for (const section of sections) {
      await page.locator(`[data-section="${section}"]`).scrollIntoViewIfNeeded();
    }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    // S6: the footer scene (measured 3:1, formerly a 160 px placeholder) now closes the page.
    await expect(page.locator('[data-section="footer"] .footer-scene')).toBeInViewport();
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
});
