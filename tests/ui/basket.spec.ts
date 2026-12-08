import { test, expect } from '../../src/fixtures';

test.describe('Basket', () => {
  // loggedInPage logs in through the API, so only adding to the basket happens in the UI.
  test('logged-in user can add a product and see it in the basket @smoke', async ({
    loggedInPage,
    apiUser,
    searchResultsPage,
    basketPage,
  }) => {
    const productName = 'Apple Juice (1000ml)';

    await searchResultsPage.open('Apple Juice');
    await searchResultsPage.addToBasket(productName);
    // Wait for the app to confirm before leaving the page, otherwise we could open the
    // basket before the "add" request has finished.
    await expect(searchResultsPage.basketConfirmation).toContainText(productName);

    await basketPage.open();

    await expect(loggedInPage.getByRole('heading', { name: /your basket/i })).toContainText(
      apiUser.email,
    );
    await expect(basketPage.itemRows).toHaveCount(1);
    await expect(basketPage.itemRow(productName)).toContainText('1.99¤');
    await expect(basketPage.totalPrice).toContainText('1.99¤');
  });
});
