import AxeBuilder from '@axe-core/playwright';
import { Page, test as base, expect } from '@playwright/test';
import { AuthApi, Session } from '../api/AuthApi';
import { BasketApi } from '../api/BasketApi';
import { CheckoutApi } from '../api/CheckoutApi';
import { ProductApi } from '../api/ProductApi';
import { buildUser, TestUser } from '../data/userBuilder';
import { BasketPage } from '../pages/BasketPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { DataExportPage } from '../pages/DataExportPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { NavBar } from '../pages/NavBar';
import { ProductDialog } from '../pages/ProductDialog';
import { RegisterPage } from '../pages/RegisterPage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { env } from '../utils/env';

type RegisteredUser = TestUser & Session;

interface Fixtures {
  authApi: AuthApi;
  productApi: ProductApi;
  /** A brand-new user created through the API, already logged in (token and basket id included). */
  apiUser: RegisteredUser;
  /** Basket calls made as apiUser. */
  basketApi: BasketApi;
  /** Address, card and order-history calls made as apiUser. */
  checkoutApi: CheckoutApi;
  /** The normal page, but already logged in as apiUser. No login form involved. */
  loggedInPage: Page;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  navBar: NavBar;
  searchResultsPage: SearchResultsPage;
  productDialog: ProductDialog;
  basketPage: BasketPage;
  checkoutPage: CheckoutPage;
  dataExportPage: DataExportPage;
  /** Makes an axe accessibility scanner for the current page, with the project's settings. */
  makeAxeBuilder: () => AxeBuilder;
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
    const session = await authApi.getSession(user.email, user.password);
    await use({ ...user, ...session });
  },

  basketApi: async ({ request, apiUser }, use) => {
    await use(new BasketApi(request, apiUser.token));
  },

  checkoutApi: async ({ request, apiUser }, use) => {
    await use(new CheckoutApi(request, apiUser.token));
  },

  /**
   * Logs in by copying what Juice Shop's own login stores in the browser:
   * the token (cookie + localStorage) and the basket id (sessionStorage).
   * addInitScript runs before the app's code on every page load, so the app starts logged in.
   */
  loggedInPage: async ({ page, apiUser, baseURL }, use) => {
    const url = baseURL ?? env.baseURL;
    await page.context().addCookies([{ name: 'token', value: apiUser.token, url }]);
    await page.addInitScript(({ token, basketId }) => {
      window.localStorage.setItem('token', token);
      window.sessionStorage.setItem('bid', String(basketId));
    }, apiUser);
    await use(page);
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

  navBar: async ({ page }, use) => {
    await use(new NavBar(page));
  },

  searchResultsPage: async ({ page }, use) => {
    await use(new SearchResultsPage(page));
  },

  productDialog: async ({ page }, use) => {
    await use(new ProductDialog(page));
  },

  basketPage: async ({ page }, use) => {
    await use(new BasketPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  dataExportPage: async ({ page }, use) => {
    await use(new DataExportPage(page));
  },

  /**
   * Same settings for every scan: WCAG 2.0/2.1 level A and AA rules only, and skip
   * Juice Shop's pop-up notifications (they come and go, so they'd make results random).
   */
  makeAxeBuilder: async ({ page }, use) => {
    await use(() =>
      new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .exclude('mat-snack-bar-container')
        .exclude('app-challenge-solved-notification')
        .exclude('app-server-started-notification'),
    );
  },
});

export { expect };
