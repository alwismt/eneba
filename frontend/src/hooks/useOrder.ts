import { useQuery } from "@tanstack/react-query";
import { getErrorMessage } from "../api/errors";
import { USE_MOCK_API } from "../api/config";
import { orderKeysQueryKey, orderQueryKey } from "../api/queryKeys";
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

export function useOrderDetails(orderId: string, pollForPayment = false) {
  const query = useQuery({
    queryKey: orderQueryKey(orderId),
    queryFn: ({ signal }) => ordersService.getDetailsById(orderId, { signal }),
    enabled: Boolean(orderId),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchInterval: (currentQuery) => {
      if (!pollForPayment) return false;

      const paymentStatus = currentQuery.state.data?.paymentStatus.toLowerCase();
      return paymentStatus === "paid" || paymentStatus === "failed" || paymentStatus === "refunded"
        ? false
        : 1500;
    },
  });

  return {
    data: query.data,
    loading: query.isPending,
    error: query.error ? getErrorMessage(query.error) : null,
    retry: () => void query.refetch(),
  };
}

export function useOrderKeys(orderId: string, enabled = true) {
  const query = useQuery({
    queryKey: orderKeysQueryKey(orderId),
    queryFn: ({ signal }) => ordersService.getKeysById(orderId, { signal }),
    enabled: Boolean(orderId) && enabled,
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
