import { test, expect } from '../../src/fixtures';

/**
 * Was FLAKY ON PURPOSE (week 5 demo), FIXED in week 7: race condition.
 *
 * After "Add to Basket", Juice Shop shows the "Placed ... into basket" message as soon as the
 * item is saved, but the basket badge is updated by a SEPARATE request that comes after.
 *
 * Before: the test read the badge ONCE with textContent(), right after the message, so it
 * failed whenever the badge request was slower (4/10 normally, 10/10 with a slow API).
 * Flake Lab: slow-network +60 points over baseline. See docs/flake-lab/.
 *
 * Fix: a web-first assertion. expect(locator).toContainText() retries until the badge
 * shows 1, so the order of the requests doesn't matter.
 *
 * Second fix, found by the "after" Flake Lab run (slow-network still failed 5/10): adding a
 * product is 4 API calls in a row (get basket, add item, get product, get basket again).
 * With slow responses the message took ~7 s and the badge ~9 s, longer than the default
 * 5 s expect timeout. These two waits get a timeout that fits a slow network.
 */
// Measured with Flake Lab's slow-network (1-2 s per call): up to ~9.5 s, so allow 15 s.
const basketUpdate = { timeout: 15_000 };

// loggedInPage isn't used directly: asking for it is what logs the browser in.
test('adding a product updates the basket badge @regression', async ({
  loggedInPage, // eslint-disable-line @typescript-eslint/no-unused-vars
  productApi,
  searchResultsPage,
  navBar,
}) => {
  const product = await productApi.findInStock();
  await searchResultsPage.open(product.name);
  await searchResultsPage.addToBasket(product.name);
  await expect(searchResultsPage.basketConfirmation).toBeVisible(basketUpdate);

  await expect(navBar.basketButton).toContainText('1', basketUpdate);
});
