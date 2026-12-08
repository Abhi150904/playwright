import { Locator, Page } from '@playwright/test';

/**
 * The checkout steps after you press "Checkout" in the basket:
 *   address -> delivery speed -> payment card -> order summary -> confirmation.
 *
 * Each choice is a table row with an unlabelled radio button, so we find the row by
 * its text and click the radio inside it. The "Continue" buttons have different
 * accessible names on each step (Juice Shop's aria-labels), checked in the browser.
 */
export class CheckoutPage {
  readonly checkoutButton: Locator;
  readonly addressContinueButton: Locator;
  readonly deliveryContinueButton: Locator;
  readonly paymentContinueButton: Locator;
  readonly placeOrderButton: Locator;
  readonly confirmationHeading: Locator;

  constructor(private readonly page: Page) {
    this.checkoutButton = page.getByRole('button', { name: /checkout/i });
    this.addressContinueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.deliveryContinueButton = page.getByRole('button', {
      name: 'Proceed to delivery method selection',
    });
    this.paymentContinueButton = page.getByRole('button', { name: 'Proceed to review' });
    this.placeOrderButton = page.getByRole('button', { name: 'Complete your purchase' });
    this.confirmationHeading = page.getByRole('heading', { name: 'Thank you for your purchase!' });
  }

  private rowContaining(text: string): Locator {
    return this.page.getByRole('row').filter({ hasText: text });
  }

  /** On the confirmation page: the product's row (name, price, quantity, line total). */
  orderLine(productName: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: productName, exact: true }) });
  }

  /** Starts on the basket page. */
  async startCheckout(): Promise<void> {
    await this.page.goto('/#/basket');
    await this.checkoutButton.click();
  }

  async chooseAddress(fullName: string): Promise<void> {
    await this.rowContaining(fullName).getByRole('radio').check();
    await this.addressContinueButton.click();
  }

  async chooseDelivery(name: string): Promise<void> {
    await this.rowContaining(name).getByRole('radio').check();
    await this.deliveryContinueButton.click();
  }

  /** Cards are shown masked, e.g. "************1111", so pick by the last 4 digits. */
  async chooseCard(lastFourDigits: string): Promise<void> {
    await this.rowContaining(lastFourDigits).getByRole('radio').check();
    await this.paymentContinueButton.click();
  }

  async placeOrder(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
