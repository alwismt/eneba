package service

import (
	"context"
	"time"
	"uuid"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
	"github.com/alwismt/eneba/internal/types"
)

//mockery:generate: true
type PaymentService interface {
	InitiatePayment(ctx context.Context, order *model.Order) (*model.Payment, error)
	GetPaymentByOrder(ctx context.Context, userID, orderID uuid.UUID) (*model.Payment, error)
	GetPayment(ctx context.Context, userID, paymentID uuid.UUID) (*model.Payment, error)
}

type paymentService struct {
	paymentRepo     repo.PaymentRepo
	orderItemsRepo  repo.OrderItemsRepo
	productKeysRepo repo.ProductOfferKeysRepo
	transactionRepo repo.TransactionRepo
	stripeService   StripeService
}

func NewPaymentService(paymentRepo repo.PaymentRepo, orderItemsRepo repo.OrderItemsRepo,
	productKeysRepo repo.ProductOfferKeysRepo, transactionRepo repo.TransactionRepo,
	stripeService StripeService) PaymentService {
	return &paymentService{
		paymentRepo:     paymentRepo,
		orderItemsRepo:  orderItemsRepo,
		productKeysRepo: productKeysRepo,
		transactionRepo: transactionRepo,
		stripeService:   stripeService,
	}
}

func (s *paymentService) InitiatePayment(ctx context.Context, order *model.Order) (*model.Payment, error) {
	if order == nil || order.ID == uuid.Nil() || !order.Total.IsPositive() || len(order.Currency) != 3 {
		return nil, httpx.ErrBadRequest
	}

	if order.Status != types.OrderStatusPending || order.PaymentStatus == types.PaymentStatusPaid ||
		order.PaymentStatus == types.PaymentStatusRefunded {
		return nil, httpx.ErrBadRequest
	}
	minorAmount := order.Total.Mul(decimal.NewFromInt(100))
	if !minorAmount.Equal(minorAmount.Truncate(0)) {
		return nil, httpx.ErrBadRequest
	}
	items, err := s.orderItemsRepo.GetOrderItemsByOrderID(ctx, order.ID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to retrieve items to initiate payment for order %s", order.ID)
	}

	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to begin payment reservation transaction for order %s", order.ID)
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()

	if err = s.productKeysRepo.ReserveKeysWithTx(ctx, tx.Transaction, items, time.Now().Add(15*time.Minute)); err != nil {
		return nil, checkoutRepoError(ctx, err)
	}

	tx.CanCommit = true
	tx.End()

	providerPaymentID, clientSecret, err := s.stripeService.CreatePaymentIntent(
		minorAmount.IntPart(), order.Currency, order.ID.String(),
	)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to create Stripe PaymentIntent for order %s", order.ID)
	}

	payment := &model.Payment{
		OrderID:           order.ID,
		Provider:          "stripe",
		ProviderPaymentID: &providerPaymentID,
		Amount:            order.Total,
		Currency:          order.Currency,
		Status:            types.PaymentRecordStatusPending,
		ClientSecret:      clientSecret,
	}
	if err := s.paymentRepo.CreatePayment(ctx, payment); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to initiate payment for order %s", order.ID)
	}

	return payment, nil
}

func (s *paymentService) GetPaymentByOrder(ctx context.Context, userID, orderID uuid.UUID) (*model.Payment, error) {
	if userID == uuid.Nil() || orderID == uuid.Nil() {
		return nil, httpx.ErrBadRequest
	}

	payment, err := s.paymentRepo.GetPaymentByOrderID(ctx, userID, orderID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get payment for order %s", orderID)
	}

	return payment, nil
}

func (s *paymentService) GetPayment(ctx context.Context, userID, paymentID uuid.UUID) (*model.Payment, error) {
	if userID == uuid.Nil() || paymentID == uuid.Nil() {
		return nil, httpx.ErrBadRequest
	}

	payment, err := s.paymentRepo.GetPaymentByID(ctx, userID, paymentID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get payment %s", paymentID)
	}

	return payment, nil
}
