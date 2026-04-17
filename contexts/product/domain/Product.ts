export type ProductId = string;

export interface Product {
  id: ProductId;
  code: string;
  description: string;
  unit: string;
  price: number;
  category: string;
}

export interface ProductRepository {
  search(query: string, category?: string, page?: number, limit?: number): Promise<{ products: Product[], total: number }>;
  save(product: Product): Promise<void>;
  update(product: Product): Promise<void>;
  delete(id: ProductId): Promise<void>;
  saveAll(products: Product[]): Promise<void>;
}
