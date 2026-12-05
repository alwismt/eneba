import type { PaginatedResponse, PaginationParams } from "./api";
import type { Product } from "./marketplace";

export interface ProductFilters {
  platforms?: string[];
  regions?: string[];
  productTypes?: string[];
  genres?: string[];
}

export interface ProductListRequest extends PaginationParams {
  query?: string;
  sort?: string;
  filters?: ProductFilters;
  category?: string;
}

export type ProductListResponse = PaginatedResponse<Product>;

export interface SearchRequest {
  query: string;
  limit?: number;
}

export interface SearchResponse {
  items: Product[];
  totalItems: number;
}
