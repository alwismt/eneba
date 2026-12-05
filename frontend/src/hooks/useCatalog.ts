import { USE_MOCK_API } from "../api/config";
import { mockProductDetails, mockProductList } from "../data/mockApi";
import { productsService } from "../services/products.service";
import type { ProductListRequest } from "../types/catalog";
import { useApiResource } from "./useApiResource";

export function useProducts(request: ProductListRequest) {
  return useApiResource(
    (signal) => productsService.list(request, { signal }),
    [JSON.stringify(request)],
    USE_MOCK_API ? mockProductList : undefined,
  );
}

export function useProduct(slug: string) {
  return useApiResource(
    (signal) => productsService.getBySlug(slug, { signal }),
    [slug],
    USE_MOCK_API ? mockProductDetails : undefined,
  );
}
