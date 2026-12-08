import { test, expect } from '../../src/fixtures';
import { buildAddress, buildCard } from '../../src/data/checkoutBuilders';
import { formatPrice } from '../../src/utils/price';

test.describe('Checkout', () => {
  test('logged-in user can check out a basket @smoke', async ({
    loggedInPage,
    apiUser,
    basketApi,
    checkoutApi,
    productApi,
    checkoutPage,
  }) => {
    // Arrange through the API (fast and reliable): 2 of a well-stocked product in the
    // basket, a saved address and a saved card. Only the checkout itself is done in the UI.
    // Each setup call is checked, so a broken setup fails here with a clear message
    // instead of as a confusing UI timeout later.
    const product = await productApi.findInStock();
    const added = await basketApi.addItem(apiUser.basketId, product.id, 2);
    expect(added.status(), 'test setup: add product to basket').toBe(200);
    const address = buildAddress();
    expect((await checkoutApi.addAddress(address)).status(), 'test setup: add address').toBe(201);
    expect((await checkoutApi.addCard(buildCard())).status(), 'test setup: add card').toBe(201);

    // Act
    await checkoutPage.startCheckout();
    await checkoutPage.chooseAddress(address.fullName);
    await checkoutPage.chooseDelivery('Standard Delivery');
    await checkoutPage.chooseCard('1111');
    await checkoutPage.placeOrder();

    // Assert: the confirmation page lists the product, price, quantity and line total...
    await expect(checkoutPage.confirmationHeading).toBeVisible();
    await expect(loggedInPage).toHaveURL(/#\/order-completion\//);
    await expect(checkoutPage.orderLine(product.name).getByRole('cell')).toHaveText([
      product.name,
      formatPrice(product.price),
      '2',
      formatPrice(product.price * 2),
    ]);

    // ...and the order really exists on the server, under the id shown in the URL.
    const orderId = loggedInPage.url().split('/order-completion/')[1];
    const orders = (await (await checkoutApi.orderHistory()).json()).data;
    expect(orders.map((o: { orderId: string }) => o.orderId)).toContain(orderId);
  });
});
