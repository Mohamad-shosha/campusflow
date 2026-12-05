import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end suite (P8-02). The tests register users and create bookings and payments, so they
 * run against a throwaway stack, never the development database:
 *
 *   npm run e2e         # starts docker-compose.e2e.yml (fresh DB), runs, then deletes it
 *   npm run e2e:stack   # against an already running disposable stack at E2E_BASE_URL (CI)
 *
 * Without E2E_BASE_URL the default is the isolated stack's port, so a bare `playwright test`
 * cannot write test data into the dev stack on http://localhost.
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:8090';

export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e-results',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  // On CI, 'github' turns every failure into an annotation (test name + error) shown on the run
  // and the pull request, so failures are visible without downloading logs or the report.
  reporter: process.env.CI
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'e2e-report' }]]
    : [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
      testIgnore: [/\.mobile\.spec\.ts$/, /a11y\.spec\.ts$/],
    },
    {
      // axe scans of large pages are heavy; more than two at once crashed the headless renderer
      // on an ordinary dev machine ("Target page, context or browser has been closed").
      name: 'a11y',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
      testMatch: /a11y\.spec\.ts$/,
      workers: 2,
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'], viewport: { width: 360, height: 740 } },
      testMatch: /\.mobile\.spec\.ts$/,
    },
  ],
});
