import { defineConfig, devices } from '@playwright/test';

// Auftrag 021: cross-browser smoke tests against the production build in the three Playwright
// engines (Chromium, Firefox, WebKit), desktop and phone viewports. Playwright's WebKit on Windows
// is not Safari on macOS or iOS; results are reported as "WebKit (Playwright, Windows)" only.
// Always builds fresh; never reuses a running server. Bound to 127.0.0.1 only.
const desktop = { viewport: { width: 1440, height: 900 } };
// Firefox has no mobile emulation in Playwright; all engines use the same phone viewport so the
// responsive layout is compared, not touch or user-agent behaviour.
const phone = { viewport: { width: 390, height: 844 } };

export default defineConfig({
  testDir: './tests/cross-browser',
  outputDir: './test-results/cross',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4326',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4326',
    url: 'http://127.0.0.1:4326',
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'], ...desktop } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'], ...desktop } },
    { name: 'webkit-desktop', use: { ...devices['Desktop Safari'], ...desktop } },
    { name: 'chromium-phone', use: { ...devices['Desktop Chrome'], ...phone } },
    { name: 'firefox-phone', use: { ...devices['Desktop Firefox'], ...phone } },
    { name: 'webkit-phone', use: { ...devices['Desktop Safari'], ...phone } },
  ],
});
