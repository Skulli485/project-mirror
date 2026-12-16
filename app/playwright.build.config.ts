import { defineConfig, devices } from '@playwright/test';

// Auftrag 016 (S5): regression tests against the real production build (`astro build` +
// `astro preview`), separate from the dev-server suite. F-015-01 showed that the CSS minifier can
// break scroll-driven animations only in the build, so motion is verified here as well.
// Always builds fresh; never reuses a running server. Bound to 127.0.0.1 only.
export default defineConfig({
  testDir: './tests/production',
  outputDir: './test-results/build',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4322',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4322',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
