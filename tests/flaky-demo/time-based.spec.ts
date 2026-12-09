import { test, expect } from '../../src/fixtures';

/**
 * Was FLAKY ON PURPOSE (week 5 demo), FIXED in week 7: time-based.
 *
 * Juice Shop asks for a CAPTCHA on the data export page if the last export was less than
 * 5 minutes ago. It compares the BROWSER's current time with the time saved in localStorage.
 *
 * Before: the test worked out "6 minutes ago" with the TEST RUNNER's clock (Node). When the
 * browser's clock differed, the CAPTCHA appeared (0/10 normally, 10/10 with the browser
 * clock 1 hour behind). Flake Lab: frozen-clock +100 points. See docs/flake-lab/.
 *
 * Fix: work out "6 minutes ago" INSIDE the browser, with the same clock the app uses,
 * so the two times always agree.
 */
test('data export asks for no CAPTCHA when the last export was over 5 minutes ago @regression', async ({
  loggedInPage,
  dataExportPage,
}) => {
  // This function runs in the browser, so Date.now() is the browser's clock.
  await loggedInPage.addInitScript(() => {
    const sixMinutesAgo = new Date(Date.now() - 6 * 60_000);
    window.localStorage.setItem('lstdtxprt', JSON.stringify(sixMinutesAgo));
  });

  await dataExportPage.open();

  await expect(dataExportPage.requestButton).toBeVisible();
  await expect(dataExportPage.captchaInput).toBeHidden();
});
