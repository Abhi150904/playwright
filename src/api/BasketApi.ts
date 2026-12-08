import { APIRequestContext, APIResponse } from '@playwright/test';

/** One product in GET /rest/basket/:id. BasketItem is the row you update or delete. */
export interface BasketProduct {
  id: number;
  name: string;
  price: number;
  BasketItem: { id: number; quantity: number };
}

export interface OrderDetails {
  addressId: number;
  paymentId: number;
  deliveryMethodId: number;
}

/**
 * Basket endpoints for one logged-in user. Every call sends that user's token.
 *
 * Juice Shop quirk: adding a product that is already in the basket returns 500.
 * To change how many you have, use updateQuantity() on the existing basket item.
 */
export class BasketApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get headers() {
    return { Authorization: `Bearer ${this.token}` };
  }

  /** Response data has a Products array; each product carries its BasketItem (id, quantity). */
  get(basketId: number): Promise<APIResponse> {
    return this.request.get(`/rest/basket/${basketId}`, { headers: this.headers });
  }

  addItem(basketId: number, productId: number, quantity = 1): Promise<APIResponse> {
    return this.request.post('/api/BasketItems', {
      headers: this.headers,
      data: { ProductId: productId, BasketId: String(basketId), quantity },
    });
  }

  updateQuantity(basketItemId: number, quantity: number): Promise<APIResponse> {
    return this.request.put(`/api/BasketItems/${basketItemId}`, {
      headers: this.headers,
      data: { quantity },
    });
  }

  removeItem(basketItemId: number): Promise<APIResponse> {
    return this.request.delete(`/api/BasketItems/${basketItemId}`, { headers: this.headers });
  }

  /** Places the order. A successful response has an orderConfirmation id. */
  checkout(basketId: number, order: OrderDetails): Promise<APIResponse> {
    return this.request.post(`/rest/basket/${basketId}/checkout`, {
      headers: this.headers,
      data: {
        orderDetails: {
          addressId: String(order.addressId),
          paymentId: String(order.paymentId),
          deliveryMethodId: String(order.deliveryMethodId),
        },
      },
    });
  }
}
