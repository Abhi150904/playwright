import { APIResponse } from '@playwright/test';
import { test, expect } from '../../src/fixtures';
import { BasketApi, BasketProduct } from '../../src/api/BasketApi';

/** Test setup: adds one product and returns the new basket item. Fails clearly if it can't. */
async function addToBasket(basketApi: BasketApi, basketId: number, productId: number) {
  const response = await basketApi.addItem(basketId, productId, 1);
  expect(response.status(), 'test setup: add product to basket').toBe(200);
  return (await response.json()).data as { id: number };
}

/** Reads the products out of a GET /rest/basket response. */
async function basketProducts(response: APIResponse): Promise<BasketProduct[]> {
  expect(response.status()).toBe(200);
  return (await response.json()).data.Products;
}

test.describe('Basket API', () => {
  test('a new user starts with an empty basket @regression', async ({ basketApi, apiUser }) => {
    const products = await basketProducts(await basketApi.get(apiUser.basketId));

    expect(products).toEqual([]);
  });

  test('adding a product puts it in the basket with that quantity @smoke', async ({
    basketApi,
    apiUser,
    productApi,
  }) => {
    const product = await productApi.findInStock();

    const response = await basketApi.addItem(apiUser.basketId, product.id, 2);

    expect(response.status()).toBe(200);
    const products = await basketProducts(await basketApi.get(apiUser.basketId));
    expect(products).toHaveLength(1);
    expect(products[0].name).toBe(product.name);
    expect(products[0].BasketItem.quantity).toBe(2);
  });

  test('changing the quantity updates the basket @regression', async ({
    basketApi,
    apiUser,
    productApi,
  }) => {
    const product = await productApi.findInStock();
    const item = await addToBasket(basketApi, apiUser.basketId, product.id);

    const response = await basketApi.updateQuantity(item.id, 3);

    expect(response.status()).toBe(200);
    const products = await basketProducts(await basketApi.get(apiUser.basketId));
    expect(products[0].BasketItem.quantity).toBe(3);
  });

  test('removing an item takes it out of the basket @regression', async ({
    basketApi,
    apiUser,
    productApi,
  }) => {
    const product = await productApi.findInStock();
    const item = await addToBasket(basketApi, apiUser.basketId, product.id);

    const response = await basketApi.removeItem(item.id);

    expect(response.status()).toBe(200);
    expect(await basketProducts(await basketApi.get(apiUser.basketId))).toEqual([]);
  });

  test('ordering more than the per-user limit of a product is rejected @regression', async ({
    basketApi,
    apiUser,
    productApi,
  }) => {
    // Some products have a "limitPerUser" (e.g. 5); pick one that does.
    const product = await productApi.findInStock({ withLimitPerUser: true });
    const limit = product.stock.limitPerUser!;
    const item = await addToBasket(basketApi, apiUser.basketId, product.id);

    const response = await basketApi.updateQuantity(item.id, limit + 1);

    expect(response.status()).toBe(400);
    expect((await response.json()).error).toContain(`only up to ${limit} items`);
  });

  test('reading a basket without logging in is refused @regression', async ({
    request,
    apiUser,
  }) => {
    // Plain request with no Authorization header.
    const response = await request.get(`/rest/basket/${apiUser.basketId}`);

    expect(response.status()).toBe(401);
  });
});
