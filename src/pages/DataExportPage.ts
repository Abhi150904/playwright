import { Locator, Page } from '@playwright/test';

/**
 * /#/privacy-security/data-export (logged-in users only).
 * Juice Shop asks for a CAPTCHA if your last export was less than 5 minutes ago.
 * It remembers the time of the last export in localStorage under "lstdtxprt".
 */
export class DataExportPage {
  readonly requestButton: Locator;
  readonly captchaInput: Locator;

  constructor(private readonly page: Page) {
    this.requestButton = page.getByRole('button', { name: /request/i });
    this.captchaInput = page.getByRole('textbox', { name: /captcha/i });
  }

  async open(): Promise<void> {
    await this.page.goto('/#/privacy-security/data-export');
  }
}
