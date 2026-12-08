import { Locator, Page } from '@playwright/test';
import { TestUser } from '../data/userBuilder';

/**
 * Page object for /#/register.
 * Locators checked against Juice Shop in the browser: every field has an aria-label.
 */
export class RegisterPage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly securityQuestionSelect: Locator;
  readonly securityAnswerInput: Locator;
  readonly registerButton: Locator;
  /** Shown under the form when the server rejects the registration, e.g. a duplicate email. */
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.emailInput = page.getByRole('textbox', { name: 'Email address field' });
    this.passwordInput = page.getByRole('textbox', { name: 'Field for the password' });
    this.repeatPasswordInput = page.getByRole('textbox', { name: 'Field to confirm the password' });
    this.securityQuestionSelect = page.getByRole('combobox', {
      name: 'Selection list for the security question',
    });
    this.securityAnswerInput = page.getByRole('textbox', {
      name: 'Field for the answer to the security question',
    });
    this.registerButton = page.getByRole('button', { name: 'Button to complete the registration' });
    this.errorMessage = page.getByText(/email must be unique/i);
  }

  /**
   * Opens the page and waits until the security questions have loaded.
   * The dropdown loads them from the API after the page appears; clicking it before
   * they arrive does nothing, which made this test fail at random. Start waiting
   * before goto() so a fast response can't be missed.
   */
  async open(): Promise<void> {
    const questionsLoaded = this.page.waitForResponse(
      (response) => response.url().includes('/api/SecurityQuestions') && response.ok(),
    );
    await this.page.goto('/#/register');
    await questionsLoaded;
  }

  /** Fills in the whole form and submits it. The security question is picked by its text. */
  async register(user: TestUser, securityQuestion = "Mother's maiden name?"): Promise<void> {
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.repeatPasswordInput.fill(user.password);
    await this.securityQuestionSelect.click();
    await this.page.getByRole('option', { name: securityQuestion }).click();
    await this.securityAnswerInput.fill(user.securityAnswer);
    await this.registerButton.click();
  }
}
