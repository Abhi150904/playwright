import { test, expect } from '../../src/fixtures';
import { Product } from '../../src/api/ProductApi';

test.describe('Search', () => {
  test('searching from the toolbar shows the matching products @smoke', async ({
    page,
    homePage,
    navBar,
    searchResultsPage,
    productApi,
  }) => {
    // Ask the API what "apple" should return, so the test doesn't hard-code product data.
    const expected: Product[] = (await (await productApi.search('apple')).json()).data;
    expect(expected.length, 'test setup: "apple" should match some products').toBeGreaterThan(0);

    await homePage.open();
    await navBar.search('apple');

    await expect(page).toHaveURL(/#\/search\?q=apple/);
    await expect(searchResultsPage.productCards).toHaveCount(expected.length);
    for (const product of expected) {
      await expect(searchResultsPage.productCard(product.name)).toBeVisible();
    }
  });

  test('a search with no matches shows "No results found" @regression', async ({
    homePage,
    navBar,
    searchResultsPage,
  }) => {
    await homePage.open();
    await navBar.search('zzz-no-such-product-zzz');

    await expect(searchResultsPage.noResultsMessage).toBeVisible();
    await expect(searchResultsPage.productCards).toHaveCount(0);
  });
});
