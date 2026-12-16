import { expect, test } from '@playwright/test';

// Auftrag 017-B (S6) – Mira artwork against the production build: the minified HTML/CSS must keep
// the shared sprite references, the in-view gating and the social card asset intact.

test.use({ viewport: { width: 1440, height: 900 } });

test.describe('S6 artwork in the production build', () => {
  test('resolves every sprite reference with unique ids and serves the social card', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    const report = await page.evaluate(() => {
      const ids = [...document.querySelectorAll('[id]')].map((node) => node.id);
      return {
        duplicates: ids.filter((id, index) => ids.indexOf(id) !== index),
        missing: [...document.querySelectorAll('use')]
          .map((use) => use.getAttribute('href') ?? '')
          .filter((href) => !href.startsWith('#') || !document.getElementById(href.slice(1))),
        art: [...document.querySelectorAll('[data-art]')].map((node) =>
          node.getAttribute('data-art'),
        ),
        image: document.querySelector('meta[property="og:image"]')?.getAttribute('content'),
      };
    });
    expect(report.duplicates).toEqual([]);
    expect(report.missing).toEqual([]);
    expect(report.art).toHaveLength(12);
    expect(report.image).toBe('/social-card.png');
    const card = await request.get('/social-card.png');
    expect(card.status()).toBe(200);
    expect(card.headers()['content-type']).toContain('image/png');
  });

  test('animates the artwork in view only, without errors or external requests', async ({
    page,
  }) => {
    const errors: string[] = [];
    const external: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1:4322')) external.push(request.url());
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Decline' }).click();
    const scene = page.locator('[data-art="A-CNV-12"]');
    await expect(scene).not.toHaveAttribute('data-art-active', /.*/);
    for (const art of ['A-IMG-02', 'A-IMG-05', 'A-IMG-08', 'A-CNV-12']) {
      await page
        .locator(`[data-art="${art}"]`)
        .evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await expect(page.locator(`[data-art="${art}"]`)).toHaveAttribute('data-art-active', '');
    }
    await expect(scene.locator('.scene__train-motion')).toHaveCSS('animation-name', 'train-run');
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
});
