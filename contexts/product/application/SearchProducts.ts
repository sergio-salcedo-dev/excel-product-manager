import { Product, ProductRepository } from '../domain/Product';

export class SearchProducts {
  constructor(private readonly repository: ProductRepository) {}

  async execute(query: string, category?: string, page: number = 1, limit: number = 10) {
    return this.repository.search(query, category, page, limit);
  }
}
