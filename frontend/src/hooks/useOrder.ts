import { USE_MOCK_API } from "../api/config";
import { mockOrder } from "../data/mockApi";
import { ordersService } from "../services/orders.service";
import { useApiResource } from "./useApiResource";

export function useOrder(orderId: string) {
  return useApiResource(
    (signal) => ordersService.getById(orderId, { signal }),
    [orderId],
    USE_MOCK_API ? mockOrder : undefined,
  );
}
