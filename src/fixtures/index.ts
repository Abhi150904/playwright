import AxeBuilder from '@axe-core/playwright';
import { Page, Route, test as base, expect } from '@playwright/test';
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

/**
 * Flake Lab (week 6): makes the browser misbehave in ONE controlled way, chosen by
 * the FLAKE_CONDITION env variable. Normal runs use 'baseline' and change nothing.
 * The other conditions (full-file, parallel) are handled by flake-lab/run.ts.
 */
async function applyFlakeCondition(page: Page, browserName: string): Promise<void> {
  const condition = env.flakeCondition;

  if (condition === 'slow-network') {
    // Hold every API response for 1-2 s, so a test that checks the page
    // before the data arrives will fail.
    const delayApiCall = async (route: Route) => {
      const delayMs = 1000 + Math.random() * 1000;
      // A plain timer is fine here: it slows the app down, it doesn't make the test wait.
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      await route.continue();
    };
    await page.route('**/rest/**', delayApiCall);
    await page.route('**/api/**', delayApiCall);
  }

  if (condition === 'slow-cpu' && browserName === 'chromium') {
    // CDP (Chrome DevTools Protocol) only exists in Chromium. Rate 4 = 4x slower CPU.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }

  if (condition === 'frozen-clock') {
    // The browser's Date always says "one hour ago", like a PC whose clock is wrong.
    // In the past, so tests that mix the real clock with the browser's clock disagree.
    // Only one hour: Juice Shop's login cookie lives 8 h from the browser's "now", so a
    // much older date (e.g. 2025) makes it expire at once and breaks every UI login.
    // setFixedTime freezes Date only. install() would also stop timers and break Juice Shop.
    await page.clock.setFixedTime(new Date(Date.now() - 60 * 60_000));
  }
}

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
  page: async ({ page, baseURL, browserName }, use) => {
    const url = baseURL ?? env.baseURL;
    await page.context().addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url },
      { name: 'cookieconsent_status', value: 'dismiss', url },
    ]);
    await applyFlakeCondition(page, browserName);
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
