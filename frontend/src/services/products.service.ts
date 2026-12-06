import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_BACKEND_STORE, USE_MOCK_API, withQuery } from "../api/config";
import { mockProductDetails, mockProductList, resolveMock } from "../data/mockApi";
import {
  mapBackendProductListRequest,
  mapBackendProductListResponse,
  mapBackendProductDetails,
  mapBackendProductOffers,
} from "../mappers/apiMappers";
import type {
  BackendProductDto,
  BackendProductListResponseDto,
  BackendProductOfferDto,
} from "../types/apiContracts";
import type { ServiceOptions } from "../types/api";
import type { ProductListRequest, ProductListResponse } from "../types/catalog";
import type { ProductDetails } from "../types/marketplace";
import type { SellerOffer } from "../types/marketplace";

export interface ProductOfferFilters {
  platform?: string;
  region?: string;
}

export const productsService = {
  async list(
    request: ProductListRequest = {},
    options: ServiceOptions = {},
  ): Promise<ProductListResponse> {
    if (!USE_BACKEND_STORE) return resolveMock(mockProductList);

    if (request.category) {
      const dto = await apiClient.query<BackendProductListResponseDto>(
        API_ENDPOINTS.categoryProducts(request.category),
        mapBackendProductListRequest(request),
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

    const product = await apiClient.get<BackendProductDto>(API_ENDPOINTS.product(slug), options);
    return mapBackendProductDetails(product);
  },
  async getById(productId: string, options: ServiceOptions = {}): Promise<ProductDetails> {
    if (!USE_BACKEND_STORE && USE_MOCK_API) return resolveMock(mockProductDetails);

    const product = await apiClient.get<BackendProductDto>(
      API_ENDPOINTS.productById(productId),
      options,
    );
    return mapBackendProductDetails(product);
  },
  async getOffers(
    slug: string,
    filters: ProductOfferFilters = {},
    options: ServiceOptions = {},
  ): Promise<SellerOffer[]> {
    if (!USE_BACKEND_STORE && USE_MOCK_API) {
      const { offers } = await resolveMock(mockProductDetails);
      return offers.filter(
        (offer) =>
          (!filters.platform || offer.platform === filters.platform) &&
          (!filters.region || offer.region === filters.region),
      );
    }

    const path = withQuery(API_ENDPOINTS.productOffers(slug), {
      platform: filters.platform || undefined,
      region: filters.region || undefined,
    });
    const offers = await apiClient.get<BackendProductOfferDto[]>(path, options);
    return mapBackendProductOffers(offers);
  },
};
