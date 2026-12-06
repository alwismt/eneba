import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_CART_API } from "../api/config";
import { mockCart } from "../data/mockApi";
import { productsService } from "./products.service";
import {
  mapAddCartItemRequest,
  mapBackendCart,
  mapUpdateCartItemRequest,
} from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type {
  AddCartItemRequestDto,
  BackendCartDto,
  UpdateCartItemRequestDto,
} from "../types/apiContracts";
import type { AddCartItemRequest, Cart, CartItem, UpdateCartItemRequest } from "../types/cart";

let mockCartState = cloneCart(mockCart);

function cloneCart(cart: Cart): Cart {
  return {
    ...cart,
    items: cart.items.map((item) => ({ ...item })),
    totals: { ...cart.totals },
  };
}

function refreshMockTotals() {
  const total = mockCartState.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = mockCartState.items.reduce(
    (sum, item) => sum + item.oldPrice * item.quantity,
    0,
  );
  mockCartState = {
    ...mockCartState,
    totals: { subtotal, discount: subtotal - total, total },
  };
}

export const cartService = {
  async get(options: ServiceOptions = {}): Promise<Cart> {
    if (USE_MOCK_CART_API) return cloneCart(mockCartState);
    const cart = mapBackendCart(await apiClient.get<BackendCartDto>(API_ENDPOINTS.cart, options));
    await Promise.all(
      cart.items.map(async (item) => {
        if (!item.productSlug || !item.offerId) {
          item.availabilityStatus = "unknown";
          return;
        }

        try {
          const offers = await productsService.getOffers(
            item.productSlug,
            { platform: item.platform, region: item.regionCode },
            options,
          );
          const currentOffer = offers.find((offer) => offer.id === item.offerId);
          if (!currentOffer) {
            item.availableQuantity = 0;
            item.availabilityStatus = "out_of_stock";
          } else if (currentOffer.qnt === undefined) {
            item.availabilityStatus = "unknown";
          } else {
            item.availableQuantity = currentOffer.qnt;
            item.availabilityStatus = currentOffer.qnt > 0 ? "available" : "out_of_stock";
          }
        } catch (error) {
          if (options.signal?.aborted) throw error;
          item.availabilityStatus = "unknown";
        }
      }),
    );
    return cart;
  },
  async addItem(
    request: AddCartItemRequest,
    product?: Omit<CartItem, "id" | "quantity" | "selected">,
    options: ServiceOptions = {},
  ): Promise<void> {
    if (USE_MOCK_CART_API) {
      const existing = mockCartState.items.find((item) => item.offerId === request.offerId);
      if (existing) existing.quantity += request.quantity;
      else if (product) {
        mockCartState.items.push({
          ...product,
          id: request.offerId,
          offerId: request.offerId,
          quantity: request.quantity,
          selected: true,
        });
      }
      refreshMockTotals();
      return;
    }
    await apiClient.post<string, AddCartItemRequestDto>(
      API_ENDPOINTS.cartAddItem,
      mapAddCartItemRequest(request),
      options,
    );
  },
  async updateItem(
    itemId: string,
    request: UpdateCartItemRequest,
    options: ServiceOptions = {},
  ): Promise<void> {
    if (USE_MOCK_CART_API) {
      const item = mockCartState.items.find((cartItem) => cartItem.id === itemId);
      if (item) item.quantity = request.quantity;
      refreshMockTotals();
      return;
    }
    await apiClient.patch<string, UpdateCartItemRequestDto>(
      API_ENDPOINTS.cartItem(itemId),
      mapUpdateCartItemRequest(request),
      options,
    );
  },
  async removeItem(itemId: string, options: ServiceOptions = {}): Promise<void> {
    if (USE_MOCK_CART_API) {
      mockCartState.items = mockCartState.items.filter((item) => item.id !== itemId);
      refreshMockTotals();
      return;
    }
    await apiClient.delete<string>(API_ENDPOINTS.cartItem(itemId), options);
  },
  async removeItems(itemIds: string[], options: ServiceOptions = {}): Promise<void> {
    await Promise.all(itemIds.map((itemId) => this.removeItem(itemId, options)));
  },
  async clear(options: ServiceOptions = {}): Promise<void> {
    if (USE_MOCK_CART_API) {
      mockCartState.items = [];
      refreshMockTotals();
      return;
    }
    await apiClient.delete<string>(API_ENDPOINTS.cartItems, options);
  },
};
