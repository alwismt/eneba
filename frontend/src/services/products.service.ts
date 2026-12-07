import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_BACKEND_STORE, USE_MOCK_API, withQuery } from "../api/config";
import {
  mockProductDetails,
  mockProductList,
  mockSearchProducts,
  resolveMock,
} from "../data/mockApi";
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
    if (!USE_BACKEND_STORE) {
      if (!request.query?.trim()) return resolveMock(mockProductList);

      const query = request.query.trim().toLowerCase();
      const matches = mockSearchProducts.filter((product) => {
        const matchesQuery = product.title.toLowerCase().includes(query);
        const matchesType =
          !request.filters?.productTypes?.length ||
          request.filters.productTypes.includes(product.productType ?? "");
        const matchesPlatform =
          !request.filters?.platform || product.platform === request.filters.platform;
        const matchesRegion = !request.filters?.region || product.region === request.filters.region;
        return matchesQuery && matchesType && matchesPlatform && matchesRegion;
      });
      const page = request.page ?? 1;
      const pageSize = request.pageSize ?? 20;
      const start = (page - 1) * pageSize;

      return {
        items: matches.slice(start, start + pageSize),
        page,
        pageSize,
        totalItems: matches.length,
        totalPages: Math.ceil(matches.length / pageSize),
        hasNext: start + pageSize < matches.length,
        hasPrevious: page > 1,
      };
    }

    if (request.query?.trim()) {
      const dto = await apiClient.query<BackendProductListResponseDto>(
        API_ENDPOINTS.search,
        mapBackendProductListRequest(request),
        options,
      );
      return mapBackendProductListResponse(dto);
    }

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
