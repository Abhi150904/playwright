import { Locator, Page } from '@playwright/test';

/**
 * Page object for /#/login.
 *
 * TODO (week 2): open the login page with DevTools and check these locators.
 * Prefer getByRole / getByLabel if the fields have accessible names;
 * the id-based locators below are a starting point.
 */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#loginButton');
    this.errorMessage = page.getByText(/invalid email or password/i);
  }

  async open(): Promise<void> {
    await this.page.goto('/#/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
