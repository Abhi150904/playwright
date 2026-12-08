import { test, expect } from '../../src/fixtures';
import { formatPrice } from '../../src/utils/price';

test.describe('Basket', () => {
  // loggedInPage logs in through the API, so only adding to the basket happens in the UI.
  test('logged-in user can add a product and see it in the basket @smoke', async ({
    loggedInPage,
    apiUser,
    productApi,
    searchResultsPage,
    basketPage,
  }) => {
    // A product that is in stock right now (an out-of-stock product can't be added).
    const product = await productApi.findInStock();

    await searchResultsPage.open(product.name);
    await searchResultsPage.addToBasket(product.name);
    // Wait for the app to confirm before leaving the page, otherwise we could open the
    // basket before the "add" request has finished.
    await expect(searchResultsPage.basketConfirmation).toContainText(product.name);

    await basketPage.open();

    await expect(loggedInPage.getByRole('heading', { name: /your basket/i })).toContainText(
      apiUser.email,
    );
    await expect(basketPage.itemRows).toHaveCount(1);
    await expect(basketPage.itemRow(product.name)).toContainText(formatPrice(product.price));
    await expect(basketPage.totalPrice).toContainText(formatPrice(product.price));
  });
});
