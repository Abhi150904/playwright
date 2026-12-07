import { test, expect } from '../../src/fixtures';
import { Product } from '../../src/api/ProductApi';

test.describe('Products API', () => {
  test('search returns only matching products @smoke', async ({ productApi }) => {
    const response = await productApi.search('apple');

    expect(response.status()).toBe(200);
    const products: Product[] = (await response.json()).data;
    expect(products.length).toBeGreaterThan(0);

    // Juice Shop matches the search term in the name or the description.
    for (const product of products) {
      const text = `${product.name} ${product.description}`.toLowerCase();
      expect(text, `product "${product.name}" should match "apple"`).toContain('apple');
    }
  });

  test('search with no matches returns an empty list @regression', async ({ productApi }) => {
    const response = await productApi.search('zzz-no-such-product-zzz');

    expect(response.status()).toBe(200);
    expect((await response.json()).data).toEqual([]);
  });
});
