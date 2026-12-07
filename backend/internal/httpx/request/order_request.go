package request

import "uuid"

type CheckoutRequest struct {
	CartItemIDs []uuid.UUID `json:"cart_item_ids"`
}

type BuyNowRequest struct {
	OfferID  uuid.UUID `json:"offer_id" validate:"required"`
	Quantity int       `json:"quantity" validate:"required,min=1,max=99"`
}
