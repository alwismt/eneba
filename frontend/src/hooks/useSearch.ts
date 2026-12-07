import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "../api/errors";
import { searchService } from "../services/search.service";

export function useSearch(query: string) {
  const normalized = query.trim();
  const results = useQuery({
    queryKey: ["search", "suggestions", normalized],
    queryFn: ({ signal }) => searchService.search({ query: normalized, limit: 6 }, { signal }),
    enabled: Boolean(normalized),
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
  });
  const trending = useQuery({
    queryKey: ["search", "trending"],
    queryFn: ({ signal }) => searchService.trending({ signal }),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retry: 1,
  });
  return {
    data: results.data,
    error: results.error ? getErrorMessage(results.error) : null,
    loading: results.isLoading || results.isFetching,
    retry: () => void results.refetch(),
    trendingSearches: trending.data ?? [],
    trendingLoading: trending.isPending,
    trendingError: trending.error,
    retryTrending: () => void trending.refetch(),
  };
}
