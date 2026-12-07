package model

import (
	"time"
	"uuid"
)

type ProductOfferKey struct {
	ID             uuid.UUID `db:"id" json:"id"`
	OrderItemID    uuid.UUID `db:"order_item_id" json:"orderItemId"`
	ProductOfferID uuid.UUID `db:"product_offer_id" json:"productOfferId"`
	EncryptedKey   []byte    `db:"encrypted_key" json:"-"`
	Key            string    `db:"-" json:"key"`
	Status         string    `db:"status" json:"status"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
}

type ProductOfferKeys []ProductOfferKey
