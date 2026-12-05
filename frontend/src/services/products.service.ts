import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_BACKEND_STORE, USE_MOCK_API } from "../api/config";
import { mockProductDetails, mockProductList, resolveMock } from "../data/mockApi";
import {
  mapBackendProductListRequest,
  mapBackendProductListResponse,
  mapBackendProductDetails,
} from "../mappers/apiMappers";
import type {
  BackendProductDto,
  BackendProductListResponseDto,
  BackendProductOfferDto,
} from "../types/apiContracts";
import type { ServiceOptions } from "../types/api";
import type { ProductListRequest, ProductListResponse } from "../types/catalog";
import type { ProductDetails } from "../types/marketplace";

export const productsService = {
  async list(
    request: ProductListRequest = {},
    options: ServiceOptions = {},
  ): Promise<ProductListResponse> {
    if (!USE_BACKEND_STORE) return resolveMock(mockProductList);

    if (request.category) {
      const dto = await apiClient.query<BackendProductListResponseDto>(
        API_ENDPOINTS.categoryProducts(request.category),
        { page: request.page ?? 1, limit: request.pageSize ?? 20 },
        options,
      );
      return mapBackendProductListResponse(dto);
    }

    const dto = await apiClient.query<BackendProductListResponseDto>(
      API_ENDPOINTS.products,
      mapBackendProductListRequest(request),
      options,
    );
    return mapBackendProductListResponse(dto);
  },
  async getBySlug(slug: string, options: ServiceOptions = {}): Promise<ProductDetails> {
    if (!USE_BACKEND_STORE && USE_MOCK_API) return resolveMock(mockProductDetails);

    const [product, offers] = await Promise.all([
      apiClient.get<BackendProductDto>(API_ENDPOINTS.product(slug), options),
      apiClient.get<BackendProductOfferDto[]>(API_ENDPOINTS.productOffers(slug), options),
    ]);
    return mapBackendProductDetails(product, offers);
  },
};
