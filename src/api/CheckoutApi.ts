import { APIRequestContext, APIResponse } from '@playwright/test';
import { TestAddress, TestCard } from '../data/checkoutBuilders';

/**
 * What a logged-in user needs before checking out: saved addresses and cards,
 * plus their order history afterwards. (Juice Shop really does spell it "Addresss".)
 */
export class CheckoutApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  addAddress(address: TestAddress): Promise<APIResponse> {
    return this.request.post('/api/Addresss', { headers: this.headers, data: address });
  }

  addCard(card: TestCard): Promise<APIResponse> {
    return this.request.post('/api/Cards', { headers: this.headers, data: card });
  }

  orderHistory(): Promise<APIResponse> {
    return this.request.get('/rest/order-history', { headers: this.headers });
  }
}
