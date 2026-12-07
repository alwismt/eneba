package repo

import (
	"context"
	"database/sql"
	"errors"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

var ErrStripePaymentNotFound = errors.New("payment not found for Stripe event")

type paymentRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

//mockery:generate: true
type PaymentRepo interface {
	CreatePayment(ctx context.Context, payment *model.Payment) error
	GetPaymentByOrderID(ctx context.Context, userID, orderID uuid.UUID) (*model.Payment, error)
	GetPaymentByID(ctx context.Context, userID, paymentID uuid.UUID) (*model.Payment, error)
	RecordStripeWebhookEventWithTx(ctx context.Context, tx *sqlx.Tx, event *model.StripeWebhookEvent) (bool, error)
	GetPaymentByStripePaymentIntentIDWithTx(ctx context.Context, tx *sqlx.Tx, paymentIntentID string) (*model.Payment, error)
	GetOrderForUpdateWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) (*model.Order, error)
	UpdatePaymentStatusWithTx(ctx context.Context, tx *sqlx.Tx, paymentID uuid.UUID, status types.PaymentRecordStatus, failureReason *string) error
	UpdateOrderStatusWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID, paymentStatus types.PaymentStatus, orderStatus types.OrderStatus) error
	AssociateStripeWebhookEventWithPaymentWithTx(ctx context.Context, tx *sqlx.Tx, eventID string, paymentID uuid.UUID) error
}

func NewPaymentRepo(db *db.DatabaseConnection) PaymentRepo {
	return &paymentRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *paymentRepo) GetPaymentByOrderID(ctx context.Context, userID, orderID uuid.UUID) (*model.Payment, error) {
	payment := new(model.Payment)
	query := `SELECT p.id, p.order_id, p.provider, p.provider_payment_id, p.amount, p.currency,
		p.status, p.failure_reason, p.created_at, p.updated_at
		FROM payments p
		JOIN orders o ON o.id = p.order_id
		WHERE p.order_id = $1 AND o.user_id = $2
		ORDER BY p.created_at DESC, p.id DESC
		LIMIT 1`
	if err := r.roDb.GetContext(ctx, payment, query, orderID, userID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get payment for order %s and user %s", orderID, userID)
	}

	return payment, nil
}

func (r *paymentRepo) GetPaymentByID(ctx context.Context, userID, paymentID uuid.UUID) (*model.Payment, error) {
	payment := new(model.Payment)
	query := `SELECT p.id, p.order_id, p.provider, p.provider_payment_id, p.amount, p.currency,
		p.status, p.failure_reason, p.created_at, p.updated_at
		FROM payments p
		JOIN orders o ON o.id = p.order_id
		WHERE p.id = $1 AND o.user_id = $2`
	if err := r.roDb.GetContext(ctx, payment, query, paymentID, userID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get payment %s for user %s", paymentID, userID)
	}

	return payment, nil
}

func (r *paymentRepo) RecordStripeWebhookEventWithTx(ctx context.Context, tx *sqlx.Tx, event *model.StripeWebhookEvent) (bool, error) {
	var insertedEventID string

	query := `INSERT INTO stripe_webhook_events (event_id, event_type, event_created_at)
		VALUES ($1, $2, $3)
		ON CONFLICT (event_id) DO NOTHING
		RETURNING event_id`

	if err := tx.QueryRowxContext(ctx, query, event.ID, event.Type, event.CreatedAt).Scan(&insertedEventID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return false, nil
		}
		return false, logger.Errorf(ctx, err, "failed to record Stripe webhook event %s", event.ID)
	}

	return true, nil
}

func (r *paymentRepo) GetPaymentByStripePaymentIntentIDWithTx(ctx context.Context, tx *sqlx.Tx, paymentIntentID string) (*model.Payment, error) {
	payment := new(model.Payment)
	query := `SELECT p.id, p.order_id, p.provider_payment_id, p.status,
		(SELECT MAX(e.event_created_at)
			FROM stripe_webhook_events e
			WHERE e.payment_id = p.id) AS last_stripe_event_created_at
		FROM payments p
		WHERE p.provider = 'stripe' AND p.provider_payment_id = $1
		FOR UPDATE`

	if err := tx.GetContext(ctx, payment, query, paymentIntentID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrStripePaymentNotFound
		}
		return nil, logger.Errorf(ctx, err, "failed to find payment for Stripe PaymentIntent %s", paymentIntentID)
	}

	return payment, nil
}

func (r *paymentRepo) GetOrderForUpdateWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) (*model.Order, error) {
	order := new(model.Order)
	query := `SELECT id, status, payment_status FROM orders WHERE id = $1 FOR UPDATE`
	if err := tx.GetContext(ctx, order, query, orderID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get order %s for payment update", orderID)
	}

	return order, nil
}

func (r *paymentRepo) UpdatePaymentStatusWithTx(ctx context.Context, tx *sqlx.Tx, paymentID uuid.UUID, status types.PaymentRecordStatus, failureReason *string) error {
	query := `UPDATE payments
		SET status = $1, failure_reason = $2, updated_at = NOW()
		WHERE id = $3`
	if _, err := tx.ExecContext(ctx, query, status, failureReason, paymentID); err != nil {
		return logger.Errorf(ctx, err, "failed to update payment %s status", paymentID)
	}

	return nil
}

func (r *paymentRepo) UpdateOrderStatusWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID, paymentStatus types.PaymentStatus, orderStatus types.OrderStatus) error {
	query := `UPDATE orders SET payment_status = $1, status = $2, updated_at = NOW() WHERE id = $3`
	if _, err := tx.ExecContext(ctx, query, paymentStatus, orderStatus, orderID); err != nil {
		return logger.Errorf(ctx, err, "failed to update order %s status", orderID)
	}

	return nil
}

func (r *paymentRepo) AssociateStripeWebhookEventWithPaymentWithTx(ctx context.Context, tx *sqlx.Tx, eventID string, paymentID uuid.UUID) error {
	query := `UPDATE stripe_webhook_events SET payment_id = $1 WHERE event_id = $2`
	if _, err := tx.ExecContext(ctx, query, paymentID, eventID); err != nil {
		return logger.Errorf(ctx, err, "failed to associate Stripe event %s with payment %s", eventID, paymentID)
	}

	return nil
}

func (r *paymentRepo) CreatePayment(ctx context.Context, payment *model.Payment) error {
	query := `INSERT INTO payments (order_id, provider, provider_payment_id, amount, currency)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, provider_payment_id, status, failure_reason, created_at, updated_at`

	err := r.rwDb.QueryRowxContext(ctx, query, payment.OrderID, payment.Provider, payment.ProviderPaymentID, payment.Amount, payment.Currency).
		Scan(&payment.ID, &payment.ProviderPaymentID, &payment.Status, &payment.FailureReason,
			&payment.CreatedAt, &payment.UpdatedAt)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to create payment for order %s", payment.OrderID)
	}

	return nil
}
