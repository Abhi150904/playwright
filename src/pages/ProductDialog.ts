import { Locator, Page } from '@playwright/test';

/**
 * The details dialog that opens when you click a product card.
 */
export class ProductDialog {
  readonly dialog: Locator;
  readonly name: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    // Only the product dialog has a "Close Dialog" button, so this can't pick up the cookie banner.
    this.dialog = page
      .getByRole('dialog')
      .filter({ has: page.getByRole('button', { name: 'Close Dialog' }) });
    this.name = this.dialog.getByRole('heading').first();
    this.closeButton = this.dialog.getByRole('button', { name: 'Close Dialog' });
  }

  /** Any text inside the dialog, e.g. the description or the price. */
  text(value: string): Locator {
    return this.dialog.getByText(value, { exact: true });
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }
}
