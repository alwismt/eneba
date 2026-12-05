import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API, withQuery } from "../api/config";
import { mockProductDetails, mockProductList, resolveMock } from "../data/mockApi";
import {
  mapProductDetails,
  mapProductListRequest,
  mapProductListResponse,
} from "../mappers/apiMappers";
import type { ProductDetailsDto, ProductListResponseDto } from "../types/apiContracts";
import type { ServiceOptions } from "../types/api";
import type { ProductListRequest, ProductListResponse } from "../types/catalog";
import type { ProductDetails } from "../types/marketplace";

export const productsService = {
  async list(
    request: ProductListRequest = {},
    options: ServiceOptions = {},
  ): Promise<ProductListResponse> {
    if (USE_MOCK_API) return resolveMock(mockProductList);

    const query = mapProductListRequest(request);
    const dto = await apiClient.get<ProductListResponseDto>(
      withQuery(API_ENDPOINTS.products, { ...query }),
      options,
    );
    return mapProductListResponse(dto);
  },
  async getBySlug(slug: string, options: ServiceOptions = {}): Promise<ProductDetails> {
    if (USE_MOCK_API) return resolveMock(mockProductDetails);

    const dto = await apiClient.get<ProductDetailsDto>(API_ENDPOINTS.product(slug), options);
    return mapProductDetails(dto);
  },
};
