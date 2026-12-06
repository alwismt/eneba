import type { OrderDetails } from "./order";

export interface CheckoutRequest {
  cartItemIds: string[];
}

export type CheckoutResult = OrderDetails;
