package model

import (
	"time"
	"uuid"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/types"
)

type Payment struct {
	ID                       uuid.UUID                 `db:"id" json:"id"`
	OrderID                  uuid.UUID                 `db:"order_id" json:"orderId"`
	Provider                 string                    `db:"provider" json:"provider"`
	ProviderPaymentID        *string                   `db:"provider_payment_id" json:"providerPaymentId,omitempty"`
	Amount                   decimal.Decimal           `db:"amount" json:"amount"`
	Currency                 string                    `db:"currency" json:"currency"`
	Status                   types.PaymentRecordStatus `db:"status" json:"status"`
	ClientSecret             string                    `db:"-" json:"client_secret,omitempty"`
	FailureReason            *string                   `db:"failure_reason" json:"failureReason,omitempty"`
	LastStripeEventCreatedAt *time.Time                `db:"last_stripe_event_created_at" json:"-"`
	CreatedAt                time.Time                 `db:"created_at" json:"createdAt"`
	UpdatedAt                time.Time                 `db:"updated_at" json:"updatedAt"`
}
