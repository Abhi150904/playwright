import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env';

/**
 * Projects:
 *  - api: API-only tests, no browser needed, run once.
 *  - unit: plain-logic tests (Flake Lab's diagnosis), no browser and no Juice Shop.
 *  - a11y: accessibility scans, Chromium only (axe checks HTML, same in every browser).
 *  - chromium / firefox / webkit: UI tests on all 3 browser engines.
 *  - flaky-demo: Flake Lab's 3 demo tests (made flaky on purpose in week 5, fixed in week 7,
 *    now @regression and part of `npm test`). Chromium only. A test tagged @flaky-demo is
 *    still skipped by `npm test` and CI (--grep-invert), for any future broken demo.
 */
const notUiTests = /tests[\\/](api|unit|a11y|flaky-demo)[\\/]/;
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

  // In CI the tests are split over several machines ("shards"). Each shard writes a blob
  // report (raw results); a later CI job merges the blobs into one HTML report.
  reporter: process.env.CI
    ? [['list'], ['blob']]
    : [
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
      name: 'unit',
      testDir: './tests/unit',
    },
    {
      name: 'a11y',
      testDir: './tests/a11y',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'chromium',
      testIgnore: notUiTests,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: notUiTests,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: notUiTests,
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'flaky-demo',
      testDir: './tests/flaky-demo',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
