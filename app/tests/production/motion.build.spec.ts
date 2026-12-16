import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// Auftrag 016 (S5) – motion regression tests against the production build (astro build + preview).
// Scroll-driven animations are sampled at exact scroll positions; time-based animations are paused
// and sampled through the Web Animations API, so no test waits on real time.

test.use({ viewport: { width: 1440, height: 900 } });

/** Scrolls so that `selector` sits at the given progress of its `cover` range (0 … 1). */
async function scrollToCover(page: Page, selector: string, progress: number, scripts = true) {
  await page.evaluate(
    ([sel, p]) => {
      const element = document.querySelector(sel as string)!;
      const box = element.getBoundingClientRect();
      const top = box.top + window.scrollY;
      const vh = window.innerHeight;
      window.scrollTo({ top: top - (vh - (p as number) * (vh + box.height)), behavior: 'instant' });
    },
    [selector, progress],
  );
  await settle(page, scripts);
}

/** Lets the view timelines sample the new scroll position (two frames). Pages without
    JavaScript get no animation-frame callbacks, so a short pause stands in for the frames. */
async function settle(page: Page, scripts = true) {
  if (!scripts) return page.waitForTimeout(100);
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
}

const opacityOf = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((element) => Number(getComputedStyle(element).opacity));

const wordOpacities = (page: Page) =>
  page
    .locator('[data-statement] .statement__word')
    .evaluateAll((words) => words.map((word) => Number(getComputedStyle(word).opacity)));

test.describe('S5 motion in the production build', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
  });

  test('runs the scroll reveal on a view timeline and reverses it when scrolling back', async ({
    page,
  }) => {
    const target = '[data-section="deploy"] .reveal';
    const timeline = await page
      .locator(target)
      .first()
      .evaluate((element) => {
        const animation = element.getAnimations()[0] as CSSAnimation | undefined;
        return {
          name: animation?.animationName,
          timeline: animation?.timeline?.constructor.name,
          style: getComputedStyle(element).animationTimeline,
        };
      });
    expect(timeline).toEqual({ name: 'reveal-rise', timeline: 'ViewTimeline', style: 'view()' });

    await scrollToCover(page, target, 0.02);
    const entering = await opacityOf(page, target);
    // getBoundingClientRect includes the running translateY, so return to the same absolute
    // scroll offset instead of recomputing it from the (moved) box.
    const start = await page.evaluate(() => window.scrollY);
    await scrollToCover(page, target, 0.5);
    const revealed = await opacityOf(page, target);
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), start);
    await settle(page);
    const reversed = await opacityOf(page, target);

    // DL-069 (Auftrag 017-A): the fade starts at the measured readable minimum 0.96, not at 0.
    expect(entering).toBeGreaterThanOrEqual(0.96);
    expect(entering).toBeLessThan(1);
    expect(revealed).toBe(1);
    expect(reversed).toBeCloseTo(entering, 2);
  });

  test('brightens the statement word by word along the measured cover range', async ({ page }) => {
    const words = page.locator('[data-statement] .statement__word');
    const count = await words.count();
    expect(count).toBeGreaterThan(8);
    const names = await words.evaluateAll((spans) =>
      spans.map((span) => (span.getAnimations()[0] as CSSAnimation | undefined)?.animationName),
    );
    expect(new Set(names)).toEqual(new Set(['statement-word']));

    // Before cover 24 % every word rests at 0.5 (contrast-safe, see sections.css);
    // after cover 64 % every word is fully visible.
    await scrollToCover(page, '[data-statement]', 0.2);
    for (const value of await wordOpacities(page)) expect(value).toBeCloseTo(0.5, 2);
    await scrollToCover(page, '[data-statement]', 0.7);
    for (const value of await wordOpacities(page)) expect(value).toBe(1);

    // Halfway through the span: earlier words brighter than later ones, monotonic by index.
    await scrollToCover(page, '[data-statement]', 0.44);
    const middle = await wordOpacities(page);
    expect(middle[0]).toBe(1);
    expect(middle.at(-1)).toBeCloseTo(0.5, 2);
    for (let index = 1; index < middle.length; index += 1) {
      expect(middle[index]).toBeLessThanOrEqual(middle[index - 1]! + 0.001);
    }

    // Scrolling back restores the earlier state (scrubbed, reversible).
    await scrollToCover(page, '[data-statement]', 0.7);
    await scrollToCover(page, '[data-statement]', 0.44);
    expect(await wordOpacities(page)).toEqual(middle);
  });

  test('exposes the statement once as plain text to assistive technology', async ({ page }) => {
    const quote = page.locator('[data-statement] blockquote');
    await expect(quote.locator('.statement__words')).toHaveAttribute('aria-hidden', 'true');
    const text = (await quote.locator('.statement__text').textContent())!;
    const visual = (await quote.locator('.statement__words').innerText()).replace(/\s+/g, ' ');
    expect(visual.trim()).toBe(text.trim());
    const snapshot = await quote.ariaSnapshot();
    expect(snapshot.split(text.slice(1, 30)).length - 1).toBe(1);
  });

  test('rolls the announcement tab in with the measured timing', async ({ page }) => {
    const timing = await page.locator('.announcement-tab').evaluate((tab) => {
      const describe = (animation: Animation) => {
        const t = animation.effect!.getTiming();
        return {
          name: (animation as CSSAnimation).animationName,
          duration: t.duration,
          delay: t.delay,
          fill: t.fill,
        };
      };
      return {
        tab: tab.getAnimations().map(describe),
        ears: tab
          .getAnimations({ subtree: true })
          .filter((a) => (a.effect as KeyframeEffect | null)?.pseudoElement)
          .map(describe),
        easing: getComputedStyle(tab).animationTimingFunction,
      };
    });
    expect(timing.tab).toEqual([
      { name: 'announcement-roll', duration: 480, delay: 300, fill: 'backwards' },
    ]);
    expect(timing.ears).toEqual([
      { name: 'announcement-ears', duration: 80, delay: 300, fill: 'backwards' },
      { name: 'announcement-ears', duration: 80, delay: 300, fill: 'backwards' },
    ]);
    expect(timing.easing).toBe('cubic-bezier(0.32, 0.72, 0, 1)');

    // Sample the roll deterministically: paused animation, explicit current time.
    const samples = await page.locator('.announcement-tab').evaluate((tab) => {
      const animation = tab.getAnimations()[0]!;
      animation.pause();
      const at = (ms: number) => {
        animation.currentTime = ms;
        return getComputedStyle(tab).clipPath;
      };
      const result = { delay: at(100), middle: at(300 + 240), end: at(780) };
      animation.finish();
      return { ...result, finished: getComputedStyle(tab).clipPath };
    });
    expect(samples.delay).toBe('inset(0px -16px 100%)');
    expect(samples.middle).not.toBe(samples.delay);
    expect(samples.finished).toBe('none');
  });

  test('keeps revealed text readable at intermediate scroll positions in both themes (DL-069)', async ({
    page,
  }) => {
    // 2 themes × 5 containers × 4 positions, one axe scan each. Since S6 the page carries running
    // artwork, which makes each scan and the traced teardown slower (DL-083, up to ≈ 3 min under load);
    // assertions unchanged.
    test.setTimeout(300_000);
    const containers = [
      '[data-section="deploy"] .deploy__intro',
      '.testimonial-track',
      '.slip-rail',
      '.release',
      // Contains the import vignette (S6) above the mockup.
      '.import-stage',
    ];
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
      await page.goto('/');
      for (const selector of containers) {
        // entry 0 % (top edge at the viewport bottom) plus three points inside entry 0 % → cover 20 %.
        for (const entered of [0, 0.1, 0.4, 0.8]) {
          await page
            .locator(selector)
            .first()
            .evaluate((element, fraction) => {
              document.querySelector('[data-probe]')?.removeAttribute('data-probe');
              element.setAttribute('data-probe', '');
              const box = element.getBoundingClientRect();
              const enter = Math.min(box.height * fraction, window.innerHeight * 0.9);
              const top = box.top + window.scrollY - window.innerHeight + enter;
              window.scrollTo({ top, behavior: 'instant' });
            }, entered);
          await settle(page);
          const opacity = await opacityOf(page, '[data-probe]');
          expect(opacity, `${colorScheme} ${selector} at ${entered}`).toBeGreaterThanOrEqual(0.96);
          const results = await new AxeBuilder({ page })
            .withRules(['color-contrast'])
            .include('[data-probe]')
            .analyze();
          const flagged = results.violations.flatMap((violation) =>
            violation.nodes.map((node) => node.target.join(' ')),
          );
          expect(flagged, `${colorScheme} ${selector} at ${entered} (α ${opacity})`).toEqual([]);
        }
      }
    }
  });

  test('renders the dark popover shadow as a valid five-layer box shadow', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    const shadow = await page.locator('[data-consent]').evaluate((element) => {
      return {
        computed: getComputedStyle(element).boxShadow,
        token: getComputedStyle(document.documentElement).getPropertyValue('--shadow-popover'),
      };
    });
    expect(shadow.computed).not.toBe('none');
    expect(shadow.computed.match(/rgba?\(/g)).toHaveLength(5);
    expect(shadow.token).not.toContain('…');

    const invalid = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return ['popover', 'raised-sm', 'cta-primary', 'cta-dark', 'ring-hairline-inset']
        .map((name) => [name, style.getPropertyValue(`--shadow-${name}`).trim()] as const)
        .filter(([, value]) => !CSS.supports('box-shadow', value))
        .map(([name]) => name);
    });
    expect(invalid).toEqual([]);
    // DL-036: the announcement tab uses the measured dark drop shadow, not the light one.
    const filter = await page
      .locator('.announcement-tab')
      .evaluate((tab) => getComputedStyle(tab).filter);
    expect(filter).toBe('drop-shadow(rgba(0, 0, 0, 0.5) 0px 10px 20px)');
  });

  test('loads without browser errors or external requests', async ({ page }) => {
    const errors: string[] = [];
    const external: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1:4322')) external.push(request.url());
    });
    await page.goto('/');
    await scrollToCover(page, '[data-statement]', 0.5);
    await scrollToCover(page, '.footer-cta', 0.5);
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
});

test.describe('S5 motion fallbacks in the production build', () => {
  test('shows every animated element in its end state under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await scrollToCover(page, '[data-statement]', 0.2);
    for (const value of await wordOpacities(page)) expect(value).toBe(1);
    const animated = await page.evaluate(
      () =>
        document
          .getAnimations()
          .map((animation) => (animation as CSSAnimation).animationName)
          .filter((name) =>
            ['reveal-rise', 'statement-word', 'announcement-roll', 'announcement-ears'].includes(
              name,
            ),
          ).length,
    );
    expect(animated).toBe(0);
    const hidden = await page
      .locator('.reveal')
      .evaluateAll(
        (elements) =>
          elements.filter((element) => getComputedStyle(element).opacity !== '1').length,
      );
    expect(hidden).toBe(0);
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('never leaves revealed content or the statement invisible', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/');
      const count = await page.locator('.reveal').count();
      expect(count).toBeGreaterThan(10);
      const stuck: string[] = [];
      for (let index = 0; index < count; index += 1) {
        const reveal = page.locator('.reveal').nth(index);
        if (!(await reveal.isVisible())) continue; // e.g. inactive stacked Manage panels
        await reveal.evaluate((element) => {
          const box = element.getBoundingClientRect();
          const centred = box.top + window.scrollY - (window.innerHeight - box.height) / 2;
          window.scrollTo({ top: Math.max(0, centred), behavior: 'instant' });
        });
        await settle(page, false);
        const opacity = await reveal.evaluate((element) =>
          Number(getComputedStyle(element).opacity),
        );
        if (opacity < 0.99) stuck.push(`${index}: ${opacity}`);
      }
      expect(stuck).toEqual([]);
      await scrollToCover(page, '[data-statement]', 0.7, false);
      for (const value of await wordOpacities(page)) expect(value).toBe(1);
    });
  });
});

test.describe('S5 motion lifecycle in the production build', () => {
  const marqueeState = (page: Page) =>
    page
      .locator('[data-marquee-shell]')
      .first()
      .evaluate((shell) => ({
        offscreen: shell.hasAttribute('data-offscreen'),
        paused: shell.hasAttribute('data-paused'),
        play: shell.querySelector('.marquee__track')!.getAnimations()[0]?.playState,
      }));

  test('pauses an offscreen marquee and keeps a manual pause across scrolling', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const shell = '[data-marquee-shell]';
    await scrollToCover(page, shell, 0.5);
    await expect
      .poll(() => marqueeState(page))
      .toEqual({
        offscreen: false,
        paused: false,
        play: 'running',
      });
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    );
    await expect.poll(() => marqueeState(page)).toMatchObject({ offscreen: true, play: 'paused' });
    await scrollToCover(page, shell, 0.5);
    await expect
      .poll(() => marqueeState(page))
      .toMatchObject({ offscreen: false, play: 'running' });

    await page.locator('[data-marquee-toggle]').first().click();
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    );
    await expect.poll(() => marqueeState(page)).toMatchObject({ offscreen: true, paused: true });
    await scrollToCover(page, shell, 0.5);
    await expect
      .poll(() => marqueeState(page))
      .toEqual({
        offscreen: false,
        paused: true,
        play: 'paused',
      });
  });

  test('follows a live change of prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await scrollToCover(page, '[data-statement]', 0.2);
    for (const value of await wordOpacities(page)) expect(value).toBeCloseTo(0.5, 2);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await settle(page);
    for (const value of await wordOpacities(page)) expect(value).toBe(1);
    await expect(page.locator('[data-marquee-toggle]').first()).toBeHidden();

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await settle(page);
    for (const value of await wordOpacities(page)) expect(value).toBeCloseTo(0.5, 2);
  });

  test('uses the measured hover transitions and never fades the focus ring', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    // The theme controller suppresses all transitions for two frames after applying the theme.
    await expect(page.locator('html')).not.toHaveAttribute('data-theme-changing', /.*/);
    const transition = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((element) => {
          const style = getComputedStyle(element);
          return `${style.transitionDuration.split(',')[0]} ${style.transitionTimingFunction.match(/^(cubic-bezier\([^)]*\)|[a-z-]+)/)![0]}`;
        });
    expect(await transition('.hero .button--inverse')).toBe('0.15s cubic-bezier(0.22, 1, 0.36, 1)');
    expect(await transition('.mode-switch button')).toBe('0.2s cubic-bezier(0.4, 0, 0.2, 1)');
    expect(await transition('.footer-links a')).toBe('0.15s cubic-bezier(0.4, 0, 0.2, 1)');
    expect(await transition('[data-hero] [role="tab"]')).toBe('0.15s cubic-bezier(0.4, 0, 0.2, 1)');
    expect(await transition('.deploy-row__arrow')).toBe('0.15s cubic-bezier(0.22, 1, 0.36, 1)');

    const fadingRings = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button, [role="tab"], [tabindex]')]
        .filter((element) => {
          const style = getComputedStyle(element);
          const durations = style.transitionDuration.split(',').map((d) => parseFloat(d));
          return (
            /outline|(^|, )all/.test(style.transitionProperty) && Math.max(...durations) > 0.001
          );
        })
        .map((element) => element.className || element.tagName),
    );
    expect(fadingRings).toEqual([]);
  });
});

test.describe('S5 stacking with running reveal animations', () => {
  test('keeps an open popover above the following revealed content', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const trigger = page.locator('[data-section="agents"] [data-popover-trigger]').first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const panel = page.locator('[data-section="agents"] .popover[data-open] .popover__panel');
    await expect(panel).toBeVisible();
    // Every point of the open panel must hit the panel itself, not a later sibling.
    const covered = await panel.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const misses: string[] = [];
      for (const fx of [0.1, 0.5, 0.9]) {
        for (const fy of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          const hit = document.elementFromPoint(
            box.left + fx * box.width,
            box.top + fy * box.height,
          );
          if (!hit || !element.contains(hit)) misses.push(`${fx},${fy}: ${hit?.className}`);
        }
      }
      return misses;
    });
    expect(covered).toEqual([]);
  });
});
