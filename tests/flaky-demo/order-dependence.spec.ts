import { test, expect } from '../../src/fixtures';
import { AuthApi } from '../../src/api/AuthApi';
import { buildUser, TestUser } from '../../src/data/userBuilder';

/**
 * FLAKY ON PURPOSE (week 5 demo, fixed in week 7): order dependence.
 *
 * Both tests share ONE account, created once per worker in beforeAll. The first test changes
 * that account's password on the server. If the login test runs after it in the same worker,
 * it uses the old password and fails. Alone, or in a different worker, it passes.
 * (Same family as a real bug we had: tests sharing stock until Apple Juice sold out.)
 *
 * The suspect is the LOGIN test. Measured: passes alone, fails every time when the whole file
 * runs in order with 1 worker.
 * Flake Lab condition that should expose it: full-file.
 */

// BUG (on purpose): one shared account for the whole file. Each test should get its own user
// from the apiUser fixture instead.
let sharedUser: TestUser;

test.beforeAll(async ({ request }) => {
  sharedUser = buildUser();
  const response = await new AuthApi(request).register(sharedUser);
  expect(response.status(), 'setup: register the shared user').toBe(201);
});

test('user can change their password @flaky-demo', async ({ authApi }) => {
  const { token } = await authApi.getSession(sharedUser.email, sharedUser.password);

  const response = await authApi.changePassword(token, sharedUser.password, 'Changed12345!');

  expect(response.status()).toBe(200);
  // The password on the server is now different, but sharedUser.password still has the old one.
});

test('registered user can log in with their password @flaky-demo', async ({
  loginPage,
  navBar,
}) => {
  await loginPage.open();
  await loginPage.login(sharedUser.email, sharedUser.password);

  await navBar.openAccountMenu();
  await expect(navBar.userProfileMenuItem).toContainText(sharedUser.email);
});
