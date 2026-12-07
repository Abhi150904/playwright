import { test, expect } from '../../src/fixtures';

test.describe('Login', () => {
  // The user is created through the API (fast), only the login itself happens in the browser.
  test('registered user can log in @smoke', async ({ page, apiUser, loginPage }) => {
    await loginPage.open();
    await loginPage.login(apiUser.email, apiUser.password);

    // After a successful login Juice Shop goes to the search (product) page.
    // TODO (week 2): add a stronger check, e.g. the account menu shows the user's email.
    await expect(page).toHaveURL(/#\/search/);
  });

  test('wrong password shows an error @regression', async ({ apiUser, loginPage }) => {
    await loginPage.open();
    await loginPage.login(apiUser.email, 'definitely-wrong-password');

    await expect(loginPage.errorMessage).toBeVisible();
  });
});
