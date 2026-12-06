import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "../api/errors";
import { productOffersQueryKey, productQueryKey } from "../api/queryKeys";
import { USE_BACKEND_STORE, USE_MOCK_API } from "../api/config";
import { mockProductDetails, mockProductList } from "../data/mockApi";
import { catalogsService } from "../services/catalogs.service";
import { categoriesService } from "../services/categories.service";
import { productsService } from "../services/products.service";
import type { ProductListRequest } from "../types/catalog";
import type { ProductOfferFilters } from "../services/products.service";

export function useProducts(request: ProductListRequest, enabled = true) {
  return useQuery({
    queryKey: ["store", "products", request],
    queryFn: ({ signal }) => productsService.list(request, { signal }),
    placeholderData: keepPreviousData,
    initialData: !USE_BACKEND_STORE ? mockProductList : undefined,
    refetchOnWindowFocus: false,
    enabled,
  });
}

export function useProduct(slug: string, filters: ProductOfferFilters = {}) {
  const product = useQuery({
    queryKey: productQueryKey(slug),
    queryFn: ({ signal }) => productsService.getBySlug(slug, { signal }),
    initialData: !USE_BACKEND_STORE && USE_MOCK_API ? mockProductDetails : undefined,
    enabled: Boolean(slug),
    refetchOnWindowFocus: false,
  });
  const platforms =
    product.data?.platforms ??
    Array.from(
      new Set((product.data?.offers ?? []).map((offer) => offer.platform).filter(Boolean)),
    ).map((name) => ({ id: name, name }));
  const regions =
    product.data?.regions ??
    Array.from(
      new Set((product.data?.offers ?? []).map((offer) => offer.region).filter(Boolean)),
    ).map((name) => ({ id: name, name, code: name }));
  const selectedPlatform = platforms.some((platform) => platform.name === filters.platform)
    ? (filters.platform ?? "")
    : (platforms[0]?.name ?? "");
  const selectedRegion = regions.some((region) => region.code === filters.region)
    ? (filters.region ?? "")
    : (regions[0]?.code ?? "");
  const effectiveFilters = { platform: selectedPlatform, region: selectedRegion };
  const offers = useQuery({
    queryKey: productOffersQueryKey(slug, selectedPlatform, selectedRegion),
    queryFn: ({ signal }) => productsService.getOffers(slug, effectiveFilters, { signal }),
    enabled: Boolean(slug) && Boolean(product.data),
    refetchOnWindowFocus: false,
  });

  return {
    data: product.data ? { ...product.data, offers: offers.data ?? [] } : undefined,
    platforms,
    regions,
    selectedPlatform,
    selectedRegion,
    loading: product.isLoading,
    error: product.error ? getErrorMessage(product.error) : null,
    offersLoading: offers.isLoading || offers.isFetching,
    offersError: offers.error ? getErrorMessage(offers.error) : null,
    retry: () => {
      void product.refetch();
      void offers.refetch();
    },
    retryOffers: () => void offers.refetch(),
  };
}

export function useStorePlatforms() {
  return useQuery({
    queryKey: ["store", "catalog", "platforms"],
    queryFn: ({ signal }) => catalogsService.platforms({ signal }),
    refetchOnWindowFocus: false,
  });
}

export function useStoreRegions() {
  return useQuery({
    queryKey: ["store", "catalog", "regions"],
    queryFn: ({ signal }) => catalogsService.regions({ signal }),
    refetchOnWindowFocus: false,
  });
}

export function useStoreCategory(slug?: string) {
  return useQuery({
    queryKey: ["store", "category", slug],
    queryFn: ({ signal }) => categoriesService.getBySlug(slug!, { signal }),
    enabled: Boolean(slug),
  });
}

export function useStoreCategories(enabled = true) {
  return useQuery({
    queryKey: ["store", "categories"],
    queryFn: ({ signal }) => categoriesService.list({ signal }),
    enabled,
    refetchOnWindowFocus: false,
  });
}
