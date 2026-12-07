package service

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	stripe "github.com/stripe/stripe-go/v87"
	"github.com/stripe/stripe-go/v87/paymentintent"
	"github.com/stripe/stripe-go/v87/webhook"

	"github.com/alwismt/eneba/internal/model"

	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/repo"
	"github.com/alwismt/eneba/internal/types"
)

var ErrStripeNotConfigured = errors.New("Stripe is not configured")

type StripeService interface {
	CreatePaymentIntent(amount int64, currency, orderID string) (string, string, error)
	HandleWebhook(ctx context.Context, payload []byte, signature, secret string) (bool, error)
}

type stripeService struct {
	client          paymentintent.Client
	paymentRepo     repo.PaymentRepo
	orderRepo       repo.OrdersRepo
	productKeysRepo repo.ProductOfferKeysRepo
	transactionRepo repo.TransactionRepo
}

func NewStripeService(apiKey string, paymentRepo repo.PaymentRepo, orderRepo repo.OrdersRepo,
	productKeysRepo repo.ProductOfferKeysRepo, transactionRepo repo.TransactionRepo) StripeService {
	return &stripeService{
		client: paymentintent.Client{
			B:   stripe.GetBackend(stripe.APIBackend),
			Key: strings.TrimSpace(apiKey),
		},
		paymentRepo:     paymentRepo,
		orderRepo:       orderRepo,
		productKeysRepo: productKeysRepo,
		transactionRepo: transactionRepo,
	}
}

func (s *stripeService) CreatePaymentIntent(amount int64, currency, orderID string) (string, string, error) {
	if s.client.Key == "" {
		return "", "", ErrStripeNotConfigured
	}

	intent, err := s.client.New(&stripe.PaymentIntentParams{
		Amount:   stripe.Int64(amount),
		Currency: stripe.String(strings.ToLower(currency)),
		Metadata: map[string]string{
			"order_id": orderID,
		},
	})
	if err != nil {
		return "", "", fmt.Errorf("failed to create Stripe PaymentIntent: %w", err)
	}

	if intent.ID == "" || intent.ClientSecret == "" {
		return "", "", errors.New("Stripe returned an incomplete PaymentIntent")
	}

	return intent.ID, intent.ClientSecret, nil
}

func (s *stripeService) parseWebhook(payload []byte, signature, secret string) (*model.StripeWebhookEvent, error) {
	if strings.TrimSpace(secret) == "" {
		return nil, ErrStripeNotConfigured
	}

	stripeEvent, err := webhook.ConstructEventWithOptions(payload, signature, secret, webhook.ConstructEventOptions{
		IgnoreAPIVersionMismatch: true,
	})
	if err != nil {
		return nil, fmt.Errorf("%w: %v", ErrInvalidStripeWebhookSignature, err)
	}

	var intent stripe.PaymentIntent
	if err := json.Unmarshal(stripeEvent.Data.Raw, &intent); err != nil {
		return nil, fmt.Errorf("failed to parse Stripe PaymentIntent: %w", err)
	}
	if intent.ID == "" || stripeEvent.ID == "" || stripeEvent.Created <= 0 {
		return nil, ErrInvalidStripeWebhookEvent
	}

	event := &model.StripeWebhookEvent{
		ID:              stripeEvent.ID,
		Type:            string(stripeEvent.Type),
		PaymentIntentID: intent.ID,
		CreatedAt:       time.Unix(stripeEvent.Created, 0).UTC(),
	}
	if intent.LastPaymentError != nil && intent.LastPaymentError.Msg != "" {
		reason := intent.LastPaymentError.Msg
		event.FailureReason = &reason
	}
	return event, nil
}

func (s *stripeService) HandleWebhook(ctx context.Context, payload []byte, signature, webhookSecret string) (bool, error) {
	event, err := s.parseWebhook(payload, signature, webhookSecret)
	if err != nil {
		return false, err
	}

	if event.Type == "" || event.ID == "" {
		return false, ErrInvalidStripeWebhookEvent
	}

	paymentStatus := stripePaymentStatus(event.Type)
	if paymentStatus == "" {
		return false, nil
	}

	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return false, logger.Errorf(ctx, err, "failed to begin Stripe webhook transaction for event %s", event.ID)
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()

	inserted, err := s.paymentRepo.RecordStripeWebhookEventWithTx(ctx, tx.Transaction, event)
	if err != nil {
		return false, logger.Errorf(ctx, err, "failed to record Stripe webhook event %s", event.ID)
	}

	if !inserted {
		return false, nil
	}

	payment, err := s.paymentRepo.GetPaymentByStripePaymentIntentIDWithTx(ctx, tx.Transaction, event.PaymentIntentID)
	if err != nil {
		if errors.Is(err, repo.ErrStripePaymentNotFound) {
			return false, err
		}
		return false, logger.Errorf(ctx, err, "failed to retrieve payment for Stripe event %s", event.ID)
	}

	order, err := s.orderRepo.GetOrderForUpdateWithTx(ctx, tx.Transaction, payment.OrderID)
	if err != nil {
		return false, logger.Errorf(ctx, err, "failed to retrieve order %s for Stripe event %s", payment.OrderID, event.ID)
	}

	if shouldApplyStripePaymentEvent(payment, event, paymentStatus) {
		if err = s.paymentRepo.UpdatePaymentStatusWithTx(ctx, tx.Transaction, payment.ID, paymentStatus, event.FailureReason); err != nil {
			return false, logger.Errorf(ctx, err, "failed to update payment for Stripe event %s", event.ID)
		}

		orderPaymentStatus, orderStatus := stripeOrderStatuses(order, paymentStatus)
		if err = s.orderRepo.UpdateOrderStatusWithTx(ctx, tx.Transaction, order.ID, orderPaymentStatus, orderStatus); err != nil {
			return false, logger.Errorf(ctx, err, "failed to update order %s for Stripe event %s", order.ID, event.ID)
		}

		if paymentStatus == types.PaymentRecordStatusSucceeded {
			if err = s.productKeysRepo.MarkOrderKeysSoldWithTx(ctx, tx.Transaction, order.ID); err != nil {
				return false, logger.Errorf(ctx, err, "failed to fulfill keys for order %s and Stripe event %s", order.ID, event.ID)
			}
		} else if paymentStatus == types.PaymentRecordStatusFailed {
			if err = s.productKeysRepo.ReleaseOrderKeysWithTx(ctx, tx.Transaction, order.ID); err != nil {
				return false, logger.Errorf(ctx, err, "failed to release keys for order %s and Stripe event %s", order.ID, event.ID)
			}
		}
	}

	if err = s.paymentRepo.AssociateStripeWebhookEventWithPaymentWithTx(ctx, tx.Transaction, event.ID, payment.ID); err != nil {
		return false, logger.Errorf(ctx, err, "failed to associate Stripe event %s with payment %s", event.ID, payment.ID)
	}

	tx.CanCommit = true
	tx.End()
	return true, nil
}

func shouldApplyStripePaymentEvent(payment *model.Payment, event *model.StripeWebhookEvent, incomingStatus types.PaymentRecordStatus) bool {
	if payment.LastStripeEventCreatedAt != nil && !event.CreatedAt.After(*payment.LastStripeEventCreatedAt) {
		return false
	}

	switch payment.Status {
	case types.PaymentRecordStatusSucceeded, types.PaymentRecordStatusCancelled, types.PaymentRecordStatusRefunded:
		return false
	}

	return incomingStatus == types.PaymentRecordStatusSucceeded || incomingStatus == types.PaymentRecordStatusFailed
}

func stripeOrderStatuses(order *model.Order, paymentStatus types.PaymentRecordStatus) (types.PaymentStatus, types.OrderStatus) {
	orderPaymentStatus := order.PaymentStatus
	orderStatus := order.Status

	switch paymentStatus {
	case types.PaymentRecordStatusSucceeded:
		orderPaymentStatus = types.PaymentStatusPaid
		if order.Status == types.OrderStatusPending {
			orderStatus = types.OrderStatusCompleted
		}
	case types.PaymentRecordStatusFailed:
		if order.PaymentStatus != types.PaymentStatusPaid && order.PaymentStatus != types.PaymentStatusRefunded {
			orderPaymentStatus = types.PaymentStatusFailed
		}
	}

	return orderPaymentStatus, orderStatus
}

func stripePaymentStatus(eventType string) types.PaymentRecordStatus {
	switch eventType {
	case "payment_intent.succeeded":
		return types.PaymentRecordStatusSucceeded
	case "payment_intent.payment_failed":
		return types.PaymentRecordStatusFailed
	default:
		return ""
	}
}

var (
	ErrInvalidStripeWebhookSignature = errors.New("invalid Stripe webhook signature")
	ErrInvalidStripeWebhookEvent     = errors.New("invalid Stripe webhook event")
)
