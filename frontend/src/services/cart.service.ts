import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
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
import type { AddCartItemRequest, Cart, UpdateCartItemRequest } from "../types/cart";

export const cartService = {
  async get(options: ServiceOptions = {}): Promise<Cart> {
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
  async addItem(request: AddCartItemRequest, options: ServiceOptions = {}): Promise<void> {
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
    await apiClient.patch<string, UpdateCartItemRequestDto>(
      API_ENDPOINTS.cartItem(itemId),
      mapUpdateCartItemRequest(request),
      options,
    );
  },
  async removeItem(itemId: string, options: ServiceOptions = {}): Promise<void> {
    await apiClient.delete<string>(API_ENDPOINTS.cartItem(itemId), options);
  },
  async removeItems(itemIds: string[], options: ServiceOptions = {}): Promise<void> {
    await Promise.all(itemIds.map((itemId) => this.removeItem(itemId, options)));
  },
  async clear(options: ServiceOptions = {}): Promise<void> {
    await apiClient.delete<string>(API_ENDPOINTS.cartItems, options);
  },
};
