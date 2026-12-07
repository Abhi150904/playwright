import { Locator, Page } from '@playwright/test';

/**
 * Page object for the product list (home) page.
 * Page objects locate elements and perform actions. They never assert.
 */
export class HomePage {
  readonly addToBasketButtons: Locator;

  constructor(private readonly page: Page) {
    this.addToBasketButtons = page.getByRole('button', { name: /add to basket/i });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }
}
