import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendProductListRequest, mapBackendProductListResponse } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendProductListResponseDto } from "../types/apiContracts";
import type { SearchRequest, SearchResponse } from "../types/catalog";

export interface TrendingSearch {
  query: string;
  count: number;
}

export const searchService = {
  async search(
    { query, limit }: SearchRequest,
    options: ServiceOptions = {},
  ): Promise<SearchResponse> {
    const dto = await apiClient.query<BackendProductListResponseDto>(
      API_ENDPOINTS.search,
      mapBackendProductListRequest({ query, page: 1, pageSize: limit ?? 6 }),
      options,
    );
    const response = mapBackendProductListResponse(dto);
    return { items: response.items, totalItems: response.totalItems };
  },
  trending: (options: ServiceOptions = {}) =>
    apiClient.get<TrendingSearch[]>(API_ENDPOINTS.trendingSearches, options),
};
