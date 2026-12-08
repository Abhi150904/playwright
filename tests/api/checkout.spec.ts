import { test, expect } from '../../src/fixtures';
import { buildAddress, buildCard } from '../../src/data/checkoutBuilders';

// Juice Shop's delivery methods: 1 = One Day, 2 = Fast, 3 = Standard (free).
const STANDARD_DELIVERY = 3;

test.describe('Checkout API', () => {
  test('checking out places the order and empties the basket @smoke', async ({
    apiUser,
    basketApi,
    checkoutApi,
    productApi,
  }) => {
    // Arrange: 2 of a well-stocked product in the basket, plus a saved address and card.
    const product = await productApi.findInStock();
    await basketApi.addItem(apiUser.basketId, product.id, 2);
    const address = (await (await checkoutApi.addAddress(buildAddress())).json()).data;
    const card = (await (await checkoutApi.addCard(buildCard())).json()).data;

    // Act
    const response = await basketApi.checkout(apiUser.basketId, {
      addressId: address.id,
      paymentId: card.id,
      deliveryMethodId: STANDARD_DELIVERY,
    });

    // Assert: we get an order id, the basket is empty, and the order is in the history.
    expect(response.status()).toBe(200);
    const orderId: string = (await response.json()).orderConfirmation;
    expect(orderId).toEqual(expect.any(String));

    const basket = (await (await basketApi.get(apiUser.basketId)).json()).data;
    expect(basket.Products).toEqual([]);

    const orders = (await (await checkoutApi.orderHistory()).json()).data;
    const order = orders.find((o: { orderId: string }) => o.orderId === orderId);
    expect(order, `order ${orderId} should be in the history`).toBeDefined();
    expect(order.products).toEqual([
      expect.objectContaining({ name: product.name, quantity: 2 }),
    ]);
  });
});
