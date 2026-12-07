import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendOrderDetails } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, BackendOrderKeyDto } from "../types/apiContracts";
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
};
