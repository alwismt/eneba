import { useCallback, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { ApiError, getErrorMessage } from "../api/errors";
import { authSessionQueryKey, cartQueryKey, orderQueryKey } from "../api/queryKeys";
import { checkoutService } from "../services/checkout.service";
import { paymentService } from "../services/payment.service";
import { useAuthenticationSession } from "./useAuthentication";
import { useAuthStore } from "../stores/authStore";
import { useApiAction } from "./useApiAction";
import type { BuyNowRequest, CheckoutRequest, CheckoutResult } from "../types/checkout";
import type { ServiceOptions } from "../types/api";
import type { PendingProductAction, Product } from "../types/marketplace";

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

export function useBuyNow() {
  const queryClient = useQueryClient();
  const { refetch: refetchSession } = useAuthenticationSession();
  const navigate = useNavigate();
  const location = useLocation();
  const clearAuthentication = useAuthStore((state) => state.clearAuthentication);
  const pendingRef = useRef(false);

  const buyNow = useCallback(
    async (request: BuyNowRequest, product: Product) => {
      if (pendingRef.current) return null;
      pendingRef.current = true;
      try {
        const verifiedSession = await refetchSession();
        const resumeProductAction: PendingProductAction = {
          type: "buy-now",
          product,
          quantity: request.quantity,
        };
        if (verifiedSession.error instanceof ApiError && verifiedSession.error.status === 401) {
          clearAuthentication();
          queryClient.removeQueries({ queryKey: authSessionQueryKey, exact: true });
          navigate("/login", { state: { from: location, resumeProductAction }, replace: true });
          return null;
        }
        if (!verifiedSession.data) {
          if (verifiedSession.error) throw verifiedSession.error;
          navigate("/login", { state: { from: location, resumeProductAction }, replace: true });
          return null;
        }

        let order: CheckoutResult;
        try {
          order = await checkoutService.buyNow(request);
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            clearAuthentication();
            queryClient.removeQueries({ queryKey: authSessionQueryKey, exact: true });
            navigate("/login", { state: { from: location, resumeProductAction }, replace: true });
            return null;
          }
          throw error;
        }
        queryClient.setQueryData(orderQueryKey(order.id), order);
        return order;
      } finally {
        pendingRef.current = false;
      }
    },
    [clearAuthentication, location, navigate, queryClient, refetchSession],
  );

  return useApiAction(buyNow);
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
