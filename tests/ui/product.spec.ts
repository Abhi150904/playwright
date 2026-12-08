import { test, expect } from '../../src/fixtures';
import { Product } from '../../src/api/ProductApi';

test.describe('Product details', () => {
  test('clicking a product shows its name, description and price @regression', async ({
    searchResultsPage,
    productDialog,
    productApi,
  }) => {
    // Expected values come from the API, the same source the page uses.
    const results: Product[] = (await (await productApi.search('Apple Juice')).json()).data;
    const product = results.find((p) => p.name === 'Apple Juice (1000ml)');
    expect(product, 'test setup: Apple Juice should exist').toBeDefined();

    await searchResultsPage.open('Apple Juice');
    await searchResultsPage.openProduct(product!.name);

    await expect(productDialog.name).toHaveText(product!.name);
    await expect(productDialog.text(product!.description)).toBeVisible();
    // Juice Shop shows prices like "1.99¤".
    await expect(productDialog.text(`${product!.price}¤`)).toBeVisible();
  });
});
