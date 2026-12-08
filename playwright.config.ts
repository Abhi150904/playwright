import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env';

/**
 * Projects:
 *  - api: API-only tests, no browser needed, run once.
 *  - chromium / firefox / webkit: UI and accessibility tests on all 3 browser engines.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // Retries only in CI, so flaky tests show up as "flaky" in the report
  // (and become Flake Lab suspects) instead of silently passing locally.
  retries: process.env.CI ? 2 : 0,
  // 2 workers everywhere: with more, Firefox/WebKit + the Juice Shop container overload a
  // laptop and tests time out in page.goto. Pass --workers=N to override for one run.
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  use: {
    baseURL: env.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
    },
    {
      name: 'chromium',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
