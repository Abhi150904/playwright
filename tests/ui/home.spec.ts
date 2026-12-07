import { test, expect } from '../../src/fixtures';

test.describe('Home page', () => {
  test('shows the product list @smoke', async ({ page, homePage }) => {
    await homePage.open();

    await expect(page).toHaveTitle(/OWASP Juice Shop/);
    // Web-first assertion: waits until products have loaded, no sleeps needed.
    await expect(homePage.addToBasketButtons.first()).toBeVisible();
  });
});
