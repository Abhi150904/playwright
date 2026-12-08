import { test, expect } from '../../src/fixtures';

/**
 * FLAKY ON PURPOSE (week 5 demo, fixed in week 7): time-based.
 *
 * Juice Shop asks for a CAPTCHA on the data export page if the last export was less than
 * 5 minutes ago. It compares the BROWSER's current time with the time saved in localStorage.
 * This test saves "6 minutes ago", but works it out with the TEST RUNNER's clock (Node).
 * When the two clocks agree it passes. When they don't (a remote or CI browser whose clock
 * drifts, a different timezone setup, or a frozen browser clock), the CAPTCHA appears.
 *
 * Measured: passes on a normal local run; fails every time with the browser clock frozen in
 * the past. Flake Lab condition that should expose it: frozen-clock (frozen to a PAST date).
 */
test('data export asks for no CAPTCHA when the last export was over 5 minutes ago @flaky-demo', async ({
  loggedInPage,
  dataExportPage,
}) => {
  // BUG (on purpose): Date.now() here is the test runner's clock, not the browser's.
  // The fix is to take the time from the browser (or control it with page.clock).
  const sixMinutesAgo = new Date(Date.now() - 6 * 60_000);
  await loggedInPage.addInitScript((lastExport) => {
    window.localStorage.setItem('lstdtxprt', JSON.stringify(lastExport));
  }, sixMinutesAgo.toISOString());

  await dataExportPage.open();

  await expect(dataExportPage.requestButton).toBeVisible();
  await expect(dataExportPage.captchaInput).toBeHidden();
});
