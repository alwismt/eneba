import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { USE_BACKEND_STORE, USE_MOCK_API } from "../api/config";
import { mockProductDetails, mockProductList } from "../data/mockApi";
import { catalogsService } from "../services/catalogs.service";
import { categoriesService } from "../services/categories.service";
import { productsService } from "../services/products.service";
import type { ProductListRequest } from "../types/catalog";
import { useApiResource } from "./useApiResource";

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

export function useProduct(slug: string) {
  return useApiResource(
    (signal) => productsService.getBySlug(slug, { signal }),
    [slug],
    !USE_BACKEND_STORE && USE_MOCK_API ? mockProductDetails : undefined,
  );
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
