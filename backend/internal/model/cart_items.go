package model

import (
	"time"
	"uuid"
)

type CartItem struct {
	ID        uuid.UUID `db:"id" json:"id"`
	CartID    uuid.UUID `db:"cart_id" json:"cartId"`
	OfferID   uuid.UUID `db:"offer_id" json:"offerId"`
	Quantity  int       `db:"quantity" json:"quantity"`
	CreatedAt time.Time `db:"created_at" json:"-"`
	UpdatedAt time.Time `db:"updated_at" json:"-"`
	Product   *Product  `db:"-" json:"product,omitempty"`

	Cart *Cart `db:"-" json:"cart,omitempty"`
}

type CartItems []CartItem
