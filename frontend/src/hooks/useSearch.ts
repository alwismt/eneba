import { USE_MOCK_API } from "../api/config";
import { createMockSearchResponse, mockTrendingSearches } from "../data/mockApi";
import { searchService } from "../services/search.service";
import { useApiResource } from "./useApiResource";

export function useSearch(query: string) {
  const normalized = query.trim();
  const results = useApiResource(
    (signal) => searchService.search({ query: normalized, limit: 6 }, { signal }),
    [normalized],
    USE_MOCK_API ? createMockSearchResponse(normalized) : undefined,
  );
  const trending = useApiResource(
    (signal) => searchService.trending({ signal }),
    [],
    USE_MOCK_API ? mockTrendingSearches : undefined,
  );
  return { ...results, trendingSearches: trending.data ?? [] };
}
