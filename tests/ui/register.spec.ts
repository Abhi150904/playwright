import { test, expect } from '../../src/fixtures';
import { buildUser } from '../../src/data/userBuilder';

test.describe('Registration', () => {
  test('new user can register and then log in @smoke', async ({ page, registerPage, authApi }) => {
    const user = buildUser();

    await registerPage.open();
    await registerPage.register(user);

    // Juice Shop sends you to the login page after a successful registration.
    await expect(page).toHaveURL(/#\/login/);
    // Prove the account really exists: log in with it through the API.
    const response = await authApi.login(user.email, user.password);
    expect(response.status()).toBe(200);
  });

  test('registering an email that is already taken shows an error @regression', async ({
    page,
    registerPage,
    apiUser,
  }) => {
    // apiUser already exists (created through the API), so its email is taken.
    await registerPage.open();
    await registerPage.register(apiUser);

    await expect(registerPage.errorMessage).toBeVisible();
    await expect(page).toHaveURL(/#\/register/);
  });
});
