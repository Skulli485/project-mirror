import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

// Auftrag 013-F: never overwrite historical evidence (011/012/013). Default output is git-ignored;
// a dedicated evidence folder must be selected explicitly via HERO_EVIDENCE_DIR.
const output = process.env.HERO_EVIDENCE_DIR
  ? path.resolve(process.env.HERO_EVIDENCE_DIR)
  : path.resolve('test-results', 'visual-hero');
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

for (const theme of ['light', 'dark'] as const) {
  test(`captures all nine desktop views in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const directory = path.join(output, `desktop-${theme}`);
    await mkdir(directory, { recursive: true });
    for (const view of views) {
      await page.locator(`[role="tab"][data-view="${view}"]`).click();
      await expect(page.locator(`[data-panel="${view}"]`)).toBeVisible();
      await page
        .locator('[data-demo-stage]')
        .screenshot({ path: path.join(directory, `${view}.png`), animations: 'disabled' });
    }
  });

  test(`captures representative mobile views in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const directory = path.join(output, `mobile-${theme}`);
    await mkdir(directory, { recursive: true });
    for (const view of ['board', 'delegation', 'workflows']) {
      await page.locator(`[role="tab"][data-view="${view}"]`).click();
      await page
        .locator('[data-demo-stage]')
        .screenshot({ path: path.join(directory, `${view}.png`), animations: 'disabled' });
    }
  });
}

for (const theme of ['light', 'dark'] as const) {
  test(`captures the three hero modes in ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const directory = path.join(output, `hero-top-${theme}`);
    await mkdir(directory, { recursive: true });
    for (const mode of ['Plan', 'Collaborate', 'Automate']) {
      await page.getByRole('radio', { name: mode }).click();
      await page.screenshot({
        path: path.join(directory, `${mode.toLowerCase()}.png`),
        animations: 'disabled',
      });
    }
  });
}

test('captures a defined tab-transition frame sequence', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const directory = path.join(output, 'motion-board-to-table');
  await mkdir(directory, { recursive: true });
  await page
    .locator('[data-demo-stage]')
    .screenshot({ path: path.join(directory, '00-board.png') });
  await page.getByRole('tab', { name: 'Table' }).click();
  await page.waitForTimeout(80);
  await page
    .locator('[data-demo-stage]')
    .screenshot({ path: path.join(directory, '01-entering-80ms.png') });
  await page.waitForTimeout(320);
  await page
    .locator('[data-demo-stage]')
    .screenshot({ path: path.join(directory, '02-table-400ms.png') });
});
