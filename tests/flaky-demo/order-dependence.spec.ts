import { test, expect } from '../../src/fixtures';

/**
 * Was FLAKY ON PURPOSE (week 5 demo), FIXED in week 7: order dependence.
 *
 * Before: both tests shared ONE account, created once in beforeAll. The first test changed
 * its password, so the login test failed whenever it ran after it in the same worker
 * (0/10 alone, 10/10 with the whole file in order). Flake Lab: full-file +100 points.
 * See docs/flake-lab/.
 *
 * Fix: no shared state. Each test gets its own new user from the apiUser fixture,
 * so the order the tests run in doesn't matter.
 */

test('user can change their password @regression', async ({ apiUser, authApi }) => {
  const response = await authApi.changePassword(apiUser.token, apiUser.password, 'Changed12345!');

  expect(response.status()).toBe(200);
});

test('registered user can log in with their password @regression', async ({
  apiUser,
  loginPage,
  navBar,
}) => {
  await loginPage.open();
  await loginPage.login(apiUser.email, apiUser.password);

  await navBar.openAccountMenu();
  await expect(navBar.userProfileMenuItem).toContainText(apiUser.email);
});
