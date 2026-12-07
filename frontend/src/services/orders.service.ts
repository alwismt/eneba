import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API, USE_MOCK_CART_API } from "../api/config";
import { mockCart, mockOrder, resolveMock } from "../data/mockApi";
import { mapBackendOrderDetails, mapOrder } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, BackendOrderKeyDto, OrderDto } from "../types/apiContracts";
import type { Order } from "../types/order";
import type { OrderDetails, OrderKey } from "../types/order";

export const ordersService = {
  async getDetailsById(orderId: string, options: ServiceOptions = {}): Promise<OrderDetails> {
    if (USE_MOCK_CART_API) {
      const now = new Date().toISOString();
      const items = mockCart.items.map((item) => ({
        id: `${orderId}-${item.id}`,
        orderId,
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
      }));
      const total = items.reduce((sum, item) => sum + item.totalPrice, 0);

      return {
        id: orderId,
        userId: "mock-user",
        status: "pending",
        paymentStatus: "pending",
        currency: mockCart.items[0]?.currency ?? "EUR",
        subtotal: total,
        discount: 0,
        total,
        createdAt: now,
        updatedAt: now,
        items,
      };
    }

    const dto = await apiClient.get<BackendOrderDto>(API_ENDPOINTS.order(orderId), options);
    return mapBackendOrderDetails(dto);
  },
  async getKeysById(orderId: string, options: ServiceOptions = {}): Promise<OrderKey[]> {
    if (USE_MOCK_CART_API) return [];

    const keys = await apiClient.get<BackendOrderKeyDto[]>(
      API_ENDPOINTS.orderKeys(orderId),
      options,
    );
    return keys.map((key) => ({ ...key }));
  },
  async getById(orderId: string, options: ServiceOptions = {}): Promise<Order> {
    if (USE_MOCK_API) return resolveMock(mockOrder);

    const dto = await apiClient.get<OrderDto>(API_ENDPOINTS.order(orderId), options);
    return mapOrder(dto);
  },
  async list(options: ServiceOptions = {}): Promise<Order[]> {
    if (USE_MOCK_API) return resolveMock([mockOrder]);

    const dto = await apiClient.get<OrderDto[]>(API_ENDPOINTS.orders, options);
    return dto.map(mapOrder);
  },
};
