import { APIRequestContext, APIResponse } from '@playwright/test';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
}

/** One row of GET /api/Quantitys: how many are in stock, and the max one user may order. */
export interface Stock {
  ProductId: number;
  quantity: number;
  limitPerUser: number | null;
}

export type StockedProduct = Product & { stock: Stock };

export class ProductApi {
  constructor(private readonly request: APIRequestContext) {}

  search(query: string): Promise<APIResponse> {
    return this.request.get('/rest/products/search', { params: { q: query } });
  }

  /** Looks up one product by its exact name, so tests never hard-code product ids. */
  async findByName(name: string): Promise<Product> {
    const response = await this.search(name);
    const products: Product[] = (await response.json()).data;
    const product = products.find((p) => p.name === name);
    if (!product) {
      throw new Error(`No product named "${name}"`);
    }
    return product;
  }

  /**
   * Picks the product with the most stock left (optionally: one with a per-user limit).
   *
   * Why: all tests share one Juice Shop database, and every checkout really reduces stock.
   * Always buying the same product sold it out after a few runs, and then every basket
   * and checkout test failed. Choosing a well-stocked product at run time avoids that.
   */
  async findInStock(options: { withLimitPerUser?: boolean } = {}): Promise<StockedProduct> {
    const stockResponse = await this.request.get('/api/Quantitys/');
    const stock: Stock[] = (await stockResponse.json()).data;
    const candidates = stock
      .filter((s) => !options.withLimitPerUser || s.limitPerUser !== null)
      // Need enough stock to go over the limit or to buy a few without running out.
      .filter((s) => s.quantity > (s.limitPerUser ?? 0) + 5)
      .sort((a, b) => b.quantity - a.quantity);

    for (const candidate of candidates) {
      // Juice Shop keeps stock rows for deleted products (e.g. a hidden "Christmas special"
      // used in one of its challenges). Those return 404 here and can't really be bought,
      // so skip them. On a fresh database one of them had the most stock and broke CI.
      const productResponse = await this.request.get(`/api/Products/${candidate.ProductId}`);
      if (productResponse.ok()) {
        const product: Product = (await productResponse.json()).data;
        return { ...product, stock: candidate };
      }
    }
    throw new Error('No product has enough stock; restart Juice Shop to reset the data');
  }
}
