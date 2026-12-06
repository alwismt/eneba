package model

import (
	"time"
	"uuid"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/types"
)

type Order struct {
	ID            uuid.UUID           `db:"id" json:"id"`
	UserID        uuid.UUID           `db:"user_id" json:"userId"`
	Status        types.OrderStatus   `db:"status" json:"status"`
	PaymentStatus types.PaymentStatus `db:"payment_status" json:"paymentStatus"`
	Currency      string              `db:"currency" json:"currency"`
	Subtotal      decimal.Decimal     `db:"subtotal" json:"subtotal"`
	Discount      decimal.Decimal     `db:"discount" json:"discount"`
	Total         decimal.Decimal     `db:"total" json:"total"`
	CreatedAt     time.Time           `db:"created_at" json:"createdAt"`
	UpdatedAt     time.Time           `db:"updated_at" json:"updatedAt"`
	Items         OrderItems          `db:"-" json:"items"`
}
