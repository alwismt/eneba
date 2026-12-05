import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API, withQuery } from "../api/config";
import { createMockSearchResponse, mockTrendingSearches, resolveMock } from "../data/mockApi";
import { mapSearchRequest, mapSearchResponse } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { SearchResponseDto } from "../types/apiContracts";
import type { SearchRequest, SearchResponse } from "../types/catalog";

export const searchService = {
  async search(
    { query, limit }: SearchRequest,
    options: ServiceOptions = {},
  ): Promise<SearchResponse> {
    if (USE_MOCK_API) return resolveMock(createMockSearchResponse(query, limit));

    const request = mapSearchRequest({ query, limit });
    const dto = await apiClient.get<SearchResponseDto>(
      withQuery(API_ENDPOINTS.search, { ...request }),
      options,
    );
    return mapSearchResponse(dto);
  },
  trending: (options: ServiceOptions = {}) =>
    USE_MOCK_API
      ? resolveMock(mockTrendingSearches)
      : apiClient.get<string[]>(API_ENDPOINTS.trendingSearches, options),
};
