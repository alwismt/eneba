import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendOrderDetails, mapOrder } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, BackendOrderKeyDto, OrderDto } from "../types/apiContracts";
import type { Order } from "../types/order";
import type { OrderDetails, OrderKey } from "../types/order";

export const ordersService = {
  async getDetailsById(orderId: string, options: ServiceOptions = {}): Promise<OrderDetails> {
    const dto = await apiClient.get<BackendOrderDto>(API_ENDPOINTS.order(orderId), options);
    return mapBackendOrderDetails(dto);
  },
  async getKeysById(orderId: string, options: ServiceOptions = {}): Promise<OrderKey[]> {
    const keys = await apiClient.get<BackendOrderKeyDto[]>(
      API_ENDPOINTS.orderKeys(orderId),
      options,
    );
    return keys.map((key) => ({ ...key }));
  },
  async getById(orderId: string, options: ServiceOptions = {}): Promise<Order> {
    const dto = await apiClient.get<OrderDto>(API_ENDPOINTS.order(orderId), options);
    return mapOrder(dto);
  },
  async list(options: ServiceOptions = {}): Promise<Order[]> {
    const dto = await apiClient.get<OrderDto[]>(API_ENDPOINTS.orders, options);
    return dto.map(mapOrder);
  },
};
