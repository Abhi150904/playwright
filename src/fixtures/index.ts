import { test as base, expect } from '@playwright/test';
import { AuthApi } from '../api/AuthApi';
import { ProductApi } from '../api/ProductApi';
import { buildUser, TestUser } from '../data/userBuilder';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { env } from '../utils/env';

interface RegisteredUser extends TestUser {
  token: string;
}

interface Fixtures {
  authApi: AuthApi;
  productApi: ProductApi;
  /** A brand-new user created through the API, already logged in (token included). */
  apiUser: RegisteredUser;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
}

export const test = base.extend<Fixtures>({
  /**
   * Every browser test gets a page where Juice Shop's welcome dialog and cookie
   * banner are already dismissed (by setting the cookies the app checks),
   * so tests don't waste time clicking them away.
   */
  page: async ({ page, baseURL }, use) => {
    const url = baseURL ?? env.baseURL;
    await page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url },
      { name: 'cookieconsent_status', value: 'dismiss', url },
    ]);

    // TODO (week 6): apply the Flake Lab condition here, based on env.flakeCondition:
    //  - 'slow-network': page.route() on API calls, delay 1-2 s, then route.continue()
    //  - 'slow-cpu':     context.newCDPSession(page) + Emulation.setCPUThrottlingRate (Chromium only)
    //  - 'frozen-clock': page.clock.setFixedTime(...)
    // See flake-lab/conditions.ts for the full list.

    await use(page);
  },

  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  productApi: async ({ request }, use) => {
    await use(new ProductApi(request));
  },

  apiUser: async ({ authApi }, use) => {
    const user = buildUser();
    const response = await authApi.register(user);
    expect(response.status(), 'test setup: user registration should succeed').toBe(201);
    const token = await authApi.getToken(user.email, user.password);
    await use({ ...user, token });
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
});

export { expect };
