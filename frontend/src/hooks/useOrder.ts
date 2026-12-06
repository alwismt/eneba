import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "../api/errors";
import { USE_MOCK_API } from "../api/config";
import { orderQueryKey } from "../api/queryKeys";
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

export function useOrderDetails(orderId: string) {
  const query = useQuery({
    queryKey: orderQueryKey(orderId),
    queryFn: ({ signal }) => ordersService.getDetailsById(orderId, { signal }),
    enabled: Boolean(orderId),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  return {
    data: query.data,
    loading: query.isPending,
    error: query.error ? getErrorMessage(query.error) : null,
    retry: () => void query.refetch(),
  };
}
