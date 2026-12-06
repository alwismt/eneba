package request

import "uuid"

type CheckoutRequest struct {
	CartItemIDs []uuid.UUID `json:"cart_item_ids"`
}
