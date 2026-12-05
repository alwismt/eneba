import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { mockCart, resolveMock } from "../data/mockApi";
import { mapAddCartItemRequest, mapCart, mapUpdateCartItemRequest } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type {
  AddCartItemRequestDto,
  CartDto,
  UpdateCartItemRequestDto,
} from "../types/apiContracts";
import type { AddCartItemRequest, Cart, UpdateCartItemRequest } from "../types/cart";

export const cartService = {
  async get(options: ServiceOptions = {}): Promise<Cart> {
    if (USE_MOCK_API) return resolveMock(mockCart);
    return mapCart(await apiClient.get<CartDto>(API_ENDPOINTS.cart, options));
  },
  async addItem(request: AddCartItemRequest, options: ServiceOptions = {}): Promise<Cart> {
    if (USE_MOCK_API) return resolveMock(mockCart);
    const dto = await apiClient.post<CartDto, AddCartItemRequestDto>(
      API_ENDPOINTS.cartItems,
      mapAddCartItemRequest(request),
      options,
    );
    return mapCart(dto);
  },
  async updateItem(
    itemId: string,
    request: UpdateCartItemRequest,
    options: ServiceOptions = {},
  ): Promise<Cart> {
    if (USE_MOCK_API) return resolveMock(mockCart);
    const dto = await apiClient.patch<CartDto, UpdateCartItemRequestDto>(
      API_ENDPOINTS.cartItem(itemId),
      mapUpdateCartItemRequest(request),
      options,
    );
    return mapCart(dto);
  },
  async removeItem(itemId: string, options: ServiceOptions = {}): Promise<Cart> {
    if (USE_MOCK_API) return resolveMock(mockCart);
    const dto = await apiClient.delete<CartDto>(API_ENDPOINTS.cartItem(itemId), options);
    return mapCart(dto);
  },
  async clear(options: ServiceOptions = {}): Promise<Cart> {
    if (USE_MOCK_API) return resolveMock(mockCart);
    return mapCart(await apiClient.delete<CartDto>(API_ENDPOINTS.cart, options));
  },
};
