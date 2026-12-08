import { Locator, Page } from '@playwright/test';

/**
 * /#/basket: a table with one row per product, and the total underneath.
 * Only works for a logged-in user (use the loggedInPage fixture).
 */
export class BasketPage {
  readonly itemRows: Locator;
  readonly totalPrice: Locator;

  constructor(private readonly page: Page) {
    // Skip the header row: product rows are the ones with cells.
    this.itemRows = page.getByRole('row').filter({ has: page.getByRole('cell') });
    this.totalPrice = page.getByText(/total price:/i);
  }

  async open(): Promise<void> {
    await this.page.goto('/#/basket');
  }

  /** The row for one product, matched on the exact product name. */
  itemRow(name: string): Locator {
    return this.itemRows.filter({ has: this.page.getByRole('cell', { name, exact: true }) });
  }
}
