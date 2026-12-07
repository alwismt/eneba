import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import {
  mapBackendOrderDetails,
  mapBuyNowRequest,
  mapCheckoutRequest,
} from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, BuyNowRequestDto, CheckoutRequestDto } from "../types/apiContracts";
import type { BuyNowRequest, CheckoutRequest, CheckoutResult } from "../types/checkout";

export const checkoutService = {
  async submit(request: CheckoutRequest, options: ServiceOptions = {}): Promise<CheckoutResult> {
    const dto = await apiClient.post<BackendOrderDto, CheckoutRequestDto>(
      API_ENDPOINTS.checkout,
      mapCheckoutRequest(request),
      options,
    );
    return mapBackendOrderDetails(dto);
  },
  async buyNow(request: BuyNowRequest, options: ServiceOptions = {}): Promise<CheckoutResult> {
    const dto = await apiClient.post<BackendOrderDto, BuyNowRequestDto>(
      API_ENDPOINTS.buyNow,
      mapBuyNowRequest(request),
      options,
    );
    return mapBackendOrderDetails(dto);
  },
};
