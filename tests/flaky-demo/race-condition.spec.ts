import { test, expect } from '../../src/fixtures';

/**
 * FLAKY ON PURPOSE (week 5 demo, fixed in week 7): race condition.
 *
 * After "Add to Basket", Juice Shop shows the "Placed ... into basket" message as soon as the
 * item is saved, but the basket badge is updated by a SEPARATE request that comes after.
 * The test waits for the message, then reads the badge once, without waiting.
 *
 * Measured: fails about 1 in 3 runs normally, and every run when the basket API is slow.
 * Flake Lab condition that should expose it: slow-network.
 */
// loggedInPage isn't used directly: asking for it is what logs the browser in.
test('adding a product updates the basket badge @flaky-demo', async ({
  loggedInPage, // eslint-disable-line @typescript-eslint/no-unused-vars
  productApi,
  searchResultsPage,
  navBar,
}) => {
  const product = await productApi.findInStock();
  await searchResultsPage.open(product.name);
  await searchResultsPage.addToBasket(product.name);
  await expect(searchResultsPage.basketConfirmation).toBeVisible();

  // BUG (on purpose): textContent() reads the badge ONCE, right now. The badge may not be
  // updated yet. A web-first assertion would retry until it is:
  //   await expect(navBar.basketButton).toContainText('1');
  // (ESLint's prefer-web-first-assertions rule doesn't catch this, because the value is
  // stored in a variable before the expect.)
  const badgeText = await navBar.basketButton.textContent();
  expect(badgeText).toContain('1');
});
