import { Locator, Page } from '@playwright/test';

/**
 * The toolbar at the top of every Juice Shop page: search and the account menu.
 * It is shared by all pages, so it gets its own object instead of being copied into each one.
 */
export class NavBar {
  readonly openSearchButton: Locator;
  readonly searchInput: Locator;
  readonly accountMenuButton: Locator;
  /** The basket button; its text includes the number of items, e.g. "Your Basket 1". */
  readonly basketButton: Locator;
  /** First item of the account menu; its text is the logged-in user's email. */
  readonly userProfileMenuItem: Locator;

  constructor(private readonly page: Page) {
    this.openSearchButton = page.getByRole('button', { name: 'Open search' });
    // CSS as a last resort: the search input has no accessible name and no test id.
    this.searchInput = page.locator('#searchQuery input');
    this.accountMenuButton = page.getByRole('button', { name: 'Show/hide account menu' });
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    this.userProfileMenuItem = page.getByRole('menuitem', { name: 'Go to user profile' });
  }

  async search(term: string): Promise<void> {
    await this.openSearchButton.click();
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async openAccountMenu(): Promise<void> {
    await this.accountMenuButton.click();
  }
}
