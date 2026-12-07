import { test, expect } from '../../src/fixtures';
import { buildUser } from '../../src/data/userBuilder';

test.describe('Auth API', () => {
  test('register returns 201 with the new email @smoke', async ({ authApi }) => {
    const user = buildUser();

    const response = await authApi.register(user);

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.data.email).toBe(user.email);
  });

  test('login returns a token @smoke', async ({ authApi }) => {
    const user = buildUser();
    await authApi.register(user);

    const response = await authApi.login(user.email, user.password);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.authentication.token).toEqual(expect.any(String));
  });

  test('wrong password returns 401 @regression', async ({ authApi, apiUser }) => {
    const response = await authApi.login(apiUser.email, 'definitely-wrong-password');

    expect(response.status()).toBe(401);
  });
});
