import { checkoutService } from "../services/checkout.service";
import { useApiAction } from "./useApiAction";

export function useCheckoutSubmission() {
  return useApiAction(checkoutService.submit);
}
