export interface PaymentSubmission {
  paymentMethod: string;
  paymentToken?: string;
}

export interface CheckoutRequest {
  cartId: string;
  payment: PaymentSubmission;
}

export interface CheckoutResult {
  orderId: string;
}
