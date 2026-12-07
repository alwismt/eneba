import { apiClient } from "../api/client";
import { API_ENDPOINTS } from "../api/config";
import { mapBackendOrderDetails, mapCheckoutRequest } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { BackendOrderDto, CheckoutRequestDto } from "../types/apiContracts";
import type { CheckoutRequest, CheckoutResult } from "../types/checkout";

export const checkoutService = {
  async submit(request: CheckoutRequest, options: ServiceOptions = {}): Promise<CheckoutResult> {
    const dto = await apiClient.post<BackendOrderDto, CheckoutRequestDto>(
      API_ENDPOINTS.checkout,
      mapCheckoutRequest(request),
      options,
    );
    return mapBackendOrderDetails(dto);
  },
};
