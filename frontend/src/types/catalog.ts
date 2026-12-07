import type { PaginatedResponse, PaginationParams } from "./api";
import type { Product } from "./marketplace";

export interface ProductFilters {
  platform?: string;
  region?: string;
  productTypes?: string[];
  priceMin?: number;
  priceMax?: number;
}

export type StoreSortBy = "created_at" | "name" | "best_deals";
export type StoreSortOrder = "asc" | "desc";

export interface ProductListRequest extends PaginationParams {
  query?: string;
  categoryId?: string;
  sort?: { by: StoreSortBy; order: StoreSortOrder };
  filters?: ProductFilters;
  category?: string;
}

export interface ProductListResponse extends PaginatedResponse<Product> {
  hasNext?: boolean;
  hasPrevious?: boolean;
}

export interface StoreCatalogOption {
  id: string;
  value: string;
  label: string;
  count: number;
}

export interface StoreCategory {
  id: string;
  slug: string;
  name: string;
  children: StoreCategory[];
}

export interface SearchRequest {
  query: string;
  limit?: number;
}

export interface SearchResponse {
  items: Product[];
  totalItems: number;
}
