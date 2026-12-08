import { Locator, Page } from '@playwright/test';

/**
 * Page object for /#/login.
 *
 * Locators checked against Juice Shop in the browser. The inputs have aria-labels,
 * so we use getByRole. The Login button needs `exact: true` because the page also
 * has "Login with Google" and "Login with Passkey" buttons.
 */
export class LoginPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByRole('textbox', { name: 'Text field for the login email' });
    this.passwordInput = page.getByRole('textbox', { name: 'Text field for the login password' });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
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
