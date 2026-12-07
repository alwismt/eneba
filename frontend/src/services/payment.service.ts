import { apiClient } from "../api/client";
import { API_ENDPOINTS, USE_MOCK_CART_API } from "../api/config";
import type { ServiceOptions } from "../types/api";
import type { PaymentInitiationDto } from "../types/apiContracts";
import type { PaymentInitiationResult } from "../types/payment";

export const paymentService = {
  async initiate(orderId: string, options: ServiceOptions = {}): Promise<PaymentInitiationResult> {
    if (USE_MOCK_CART_API) {
      throw new Error("Card payments require a configured backend connection.");
    }

    const dto = await apiClient.post<PaymentInitiationDto>(
      API_ENDPOINTS.paymentByOrder(orderId),
      undefined,
      options,
    );

    return {
      id: dto.id,
      orderId: dto.orderId,
      provider: dto.provider,
      providerPaymentId: dto.providerPaymentId ?? null,
      amount: Number(dto.amount),
      currency: dto.currency,
      status: dto.status,
      clientSecret: dto.client_secret,
    };
  },
};
