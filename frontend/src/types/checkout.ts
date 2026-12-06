export interface CheckoutRequest {
  cartItemIds: string[];
}

export interface CheckoutResult {
  orderId: string;
}
