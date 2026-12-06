import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cartQueryKey } from "../api/queryKeys";
import { checkoutService } from "../services/checkout.service";
import { useApiAction } from "./useApiAction";
import type { CheckoutRequest } from "../types/checkout";
import type { ServiceOptions } from "../types/api";

export function useCheckoutSubmission() {
  const queryClient = useQueryClient();
  const submit = useCallback(
    async (request: CheckoutRequest, options?: ServiceOptions) => {
      const result = await checkoutService.submit(request, options);
      await queryClient.invalidateQueries({ queryKey: cartQueryKey, exact: true });
      return result;
    },
    [queryClient],
  );
  return useApiAction(submit);
}
