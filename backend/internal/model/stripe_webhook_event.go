package model

import "time"

type StripeWebhookEvent struct {
	ID              string
	Type            string
	PaymentIntentID string
	CreatedAt       time.Time
	FailureReason   *string
}
