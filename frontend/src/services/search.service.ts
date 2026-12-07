import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { createMockSearchResponse, mockTrendingSearches, resolveMock } from "../data/mockApi";
import { mapBackendProductListRequest, mapBackendProductListResponse } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendProductListResponseDto } from "../types/apiContracts";
import type { SearchRequest, SearchResponse } from "../types/catalog";

export const searchService = {
  async search(
    { query, limit }: SearchRequest,
    options: ServiceOptions = {},
  ): Promise<SearchResponse> {
    if (USE_MOCK_API) return resolveMock(createMockSearchResponse(query, limit));

    const dto = await apiClient.query<BackendProductListResponseDto>(
      API_ENDPOINTS.search,
      mapBackendProductListRequest({ query, page: 1, pageSize: limit ?? 6 }),
      options,
    );
    const response = mapBackendProductListResponse(dto);
    return { items: response.items, totalItems: response.totalItems };
  },
  trending: (options: ServiceOptions = {}) =>
    USE_MOCK_API
      ? resolveMock(mockTrendingSearches)
      : apiClient.get<string[]>(API_ENDPOINTS.trendingSearches, options),
};
