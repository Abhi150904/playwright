import { APIRequestContext, APIResponse } from '@playwright/test';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
}

export class ProductApi {
  constructor(private readonly request: APIRequestContext) {}

  search(query: string): Promise<APIResponse> {
    return this.request.get('/rest/products/search', { params: { q: query } });
  }
}
