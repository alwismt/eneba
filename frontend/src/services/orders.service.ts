import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { mockOrder, resolveMock } from "../data/mockApi";
import { mapOrder } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { OrderDto } from "../types/apiContracts";
import type { Order } from "../types/order";

export const ordersService = {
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
