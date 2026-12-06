package request

import "uuid"

type AddToCartRequest struct {
	OfferID  uuid.UUID `json:"offer_id" validate:"required,gt=0"`
	Quantity uint      `json:"quantity" validate:"required,gt=0,lte=99"`
}

type UpdateCartItemRequest struct {
	Quantity uint `json:"quantity" validate:"required,gt=0,lte=99"`
}
