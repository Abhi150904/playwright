import { Locator, Page } from '@playwright/test';

/**
 * The product grid on /#/search. Each product is an <article> card.
 */
export class SearchResultsPage {
  readonly productCards: Locator;
  readonly noResultsMessage: Locator;
  /** The "Placed <product> into basket." message shown after adding a product. */
  readonly basketConfirmation: Locator;

  constructor(private readonly page: Page) {
    this.productCards = page.getByRole('article');
    this.noResultsMessage = page.getByText('No results found');
    this.basketConfirmation = page.getByText(/placed .* into basket/i);
  }

  async open(query: string): Promise<void> {
    await this.page.goto(`/#/search?q=${encodeURIComponent(query)}`);
  }

  /**
   * The card for one product. The name must match exactly: a plain hasText filter for
   * "Apple Juice (1000ml)" would also match "Pineapple Juice (1000ml)".
   */
  productCard(name: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async openProduct(name: string): Promise<void> {
    await this.productCard(name)
      .getByRole('button', { name: 'Click for more information about the product' })
      .click();
  }

  async addToBasket(name: string): Promise<void> {
    await this.productCard(name).getByRole('button', { name: 'Add to Basket' }).click();
  }
}
