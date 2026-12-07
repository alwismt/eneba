package model

import (
	"time"
	"uuid"
)

type ProductOfferKey struct {
	ID             uuid.UUID `db:"id" json:"id"`
	OrderItemID    uuid.UUID `db:"order_item_id" json:"orderItemId"`
	ProductOfferID uuid.UUID `db:"product_offer_id" json:"productOfferId"`
	// EncryptedKey stores raw nonce || AES-256-GCM ciphertext including the authentication tag.
	EncryptedKey []byte `db:"encrypted_key" json:"-"`
	// KeyFingerprint stores the raw 32-byte SHA-256 digest of the original plaintext key.
	KeyFingerprint []byte    `db:"key_fingerprint" json:"-"`
	Status         string    `db:"status" json:"status"`
	CreatedAt      time.Time `db:"created_at" json:"createdAt"`
}

type ProductOfferKeys []ProductOfferKey

type OrderKeyResponse struct {
	ID             uuid.UUID `json:"id"`
	OrderItemID    uuid.UUID `json:"orderItemId"`
	ProductOfferID uuid.UUID `json:"productOfferId"`
	Key            string    `json:"key"`
	Status         string    `json:"status"`
	CreatedAt      time.Time `json:"createdAt"`
}

type OrderKeysResponse []OrderKeyResponse
