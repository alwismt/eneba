import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_API } from "../api/config";
import { resolveMock } from "../data/mockApi";
import { mapCheckoutRequest, mapCheckoutResult } from "../mappers/apiMappers";
import type { ServiceOptions } from "../types/api";
import type { CheckoutRequestDto, CheckoutResultDto } from "../types/apiContracts";
import type { CheckoutRequest, CheckoutResult } from "../types/checkout";

export const checkoutService = {
  async submit(request: CheckoutRequest, options: ServiceOptions = {}): Promise<CheckoutResult> {
    if (USE_MOCK_API) return resolveMock<CheckoutResult>({ orderId: "mock-order" });
    const dto = await apiClient.post<CheckoutResultDto, CheckoutRequestDto>(
      API_ENDPOINTS.checkout,
      mapCheckoutRequest(request),
      options,
    );
    return mapCheckoutResult(dto);
  },
};
