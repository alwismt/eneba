import type { OrderDetails } from "./order";

export interface CheckoutRequest {
  cartItemIds: string[];
}

export interface BuyNowRequest {
  offerId: string;
  quantity: number;
}

export type CheckoutResult = OrderDetails;
