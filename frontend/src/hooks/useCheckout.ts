import { useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cartQueryKey, orderQueryKey } from "../api/queryKeys";
import { getErrorMessage } from "../api/errors";
import { checkoutService } from "../services/checkout.service";
import { paymentService } from "../services/payment.service";
import { useApiAction } from "./useApiAction";
import type { CheckoutRequest } from "../types/checkout";
import type { ServiceOptions } from "../types/api";

export function useCheckoutSubmission() {
  const queryClient = useQueryClient();
  const submit = useCallback(
    async (request: CheckoutRequest, options?: ServiceOptions) => {
      const result = await checkoutService.submit(request, options);
      queryClient.setQueryData(orderQueryKey(result.id), result);
      await queryClient.invalidateQueries({ queryKey: cartQueryKey, exact: true });
      return result;
    },
    [queryClient],
  );
  return useApiAction(submit);
}

export function usePaymentInitiation() {
  const mutation = useMutation({
    mutationFn: (orderId: string) => paymentService.initiate(orderId),
  });

  return {
    initiate: mutation.mutateAsync,
    loading: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error) : null,
    resetError: mutation.reset,
  };
}
