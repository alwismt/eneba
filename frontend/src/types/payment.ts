export interface PaymentInitiationResult {
  id: string;
  orderId: string;
  provider: string;
  providerPaymentId: string | null;
  amount: number;
  currency: string;
  status: string;
  clientSecret: string;
}
