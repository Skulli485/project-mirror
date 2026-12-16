import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

// Auftrag 012/013-F: historical evidence under evidence/comparisons/ must never be overwritten by
// regular test runs. Default captures go to the git-ignored test-results folder; a dedicated
// evidence folder can be selected explicitly via S1_EVIDENCE_DIR.
const outputDir = process.env.S1_EVIDENCE_DIR
  ? resolve(process.env.S1_EVIDENCE_DIR)
  : resolve(process.cwd(), 'test-results', 'visual-s1');

for (const setup of [
  { name: 'desktop-light', width: 1440, height: 900, theme: 'light' },
  { name: 'desktop-dark', width: 1440, height: 900, theme: 'dark' },
  { name: 'mobile-light', width: 390, height: 844, theme: 'light' },
  { name: 'mobile-dark', width: 390, height: 844, theme: 'dark' },
] as const) {
  test(`captures ${setup.name} S1 evidence`, async ({ page }) => {
    await mkdir(outputDir, { recursive: true });
    await page.setViewportSize({ width: setup.width, height: setup.height });
    await page.addInitScript((theme) => localStorage.setItem('theme', theme), setup.theme);
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(new RegExp(setup.theme));
    await page.screenshot({ path: resolve(outputDir, `${setup.name}.png`), fullPage: false });
  });
}
