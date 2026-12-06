import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_CART_API } from "../api/config";
import { cartService } from "./cart.service";
import { mapBackendOrderDetails, mapCheckoutRequest } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, CheckoutRequestDto } from "../types/apiContracts";
import type { CheckoutRequest, CheckoutResult } from "../types/checkout";

export const checkoutService = {
  async submit(request: CheckoutRequest, options: ServiceOptions = {}): Promise<CheckoutResult> {
    if (USE_MOCK_CART_API) {
      const cart = await cartService.get(options);
      const selectedItems = cart.items.filter((item) => request.cartItemIds.includes(item.id));
      const id = `mock-order-${Date.now()}`;
      const now = new Date().toISOString();
      const order: CheckoutResult = {
        id,
        userId: "mock-user",
        status: "pending",
        paymentStatus: "pending",
        currency: selectedItems[0]?.currency ?? "EUR",
        subtotal: selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        discount: 0,
        total: selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
        createdAt: now,
        updatedAt: now,
        items: selectedItems.map((item) => ({
          id: `${id}-${item.id}`,
          orderId: id,
          productOfferId: item.offerId ?? item.id,
          productId: item.productSlug ?? item.id,
          productName: item.title,
          platformName: item.platform ?? "Digital",
          regionName: item.region ?? "Global",
          unitPrice: item.price,
          quantity: item.quantity,
          totalPrice: item.price * item.quantity,
          fulfillmentStatus: "pending",
          createdAt: now,
          updatedAt: now,
        })),
      };
      await cartService.removeItems(request.cartItemIds, options);
      return order;
    }
    const dto = await apiClient.post<BackendOrderDto, CheckoutRequestDto>(
      API_ENDPOINTS.checkout,
      mapCheckoutRequest(request),
      options,
    );
    return mapBackendOrderDetails(dto);
  },
};
