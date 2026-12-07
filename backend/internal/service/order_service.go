package service

import (
	"context"
	"errors"
	"time"
	"uuid"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
	"github.com/alwismt/eneba/internal/types"
)

var ErrInvalidCheckoutRequest = errors.New("invalid checkout request")
var ErrOrderNotPaid = errors.New("order must be paid before retrieving keys")

//mockery:generate: true
type OrderService interface {
	Checkout(ctx context.Context, req *request.CheckoutRequest, userID uuid.UUID) (*model.Order, error)
	GetOrderByID(ctx context.Context, orderID, userID uuid.UUID) (*model.Order, error)
	GetOrderItemsByOrderID(ctx context.Context, order *model.Order) (err error)
	GetOrderKeys(ctx context.Context, order *model.Order, userID uuid.UUID) (model.OrderKeysResponse, error)
}

type orderService struct {
	ordersRepo                 repo.OrdersRepo
	orderItemsRepo             repo.OrderItemsRepo
	productKeysRepo            repo.ProductOfferKeysRepo
	transactionRepo            repo.TransactionRepo
	digitalKeyEncryptionSecret string
}

func NewOrderService(ordersRepo repo.OrdersRepo, orderItemsRepo repo.OrderItemsRepo,
	productKeysRepo repo.ProductOfferKeysRepo, transactionRepo repo.TransactionRepo,
	digitalKeyEncryptionSecret string) OrderService {
	return &orderService{
		ordersRepo:                 ordersRepo,
		orderItemsRepo:             orderItemsRepo,
		productKeysRepo:            productKeysRepo,
		transactionRepo:            transactionRepo,
		digitalKeyEncryptionSecret: digitalKeyEncryptionSecret,
	}
}

func (s *orderService) Checkout(ctx context.Context, req *request.CheckoutRequest, userID uuid.UUID) (*model.Order, error) {
	if req == nil || userID == uuid.Nil() {
		return nil, ErrInvalidCheckoutRequest
	}
	seen := make(map[uuid.UUID]struct{}, len(req.CartItemIDs))

	for _, id := range req.CartItemIDs {
		if id == uuid.Nil() {
			return nil, ErrInvalidCheckoutRequest
		}

		if _, ok := seen[id]; ok {
			return nil, ErrInvalidCheckoutRequest
		}
		seen[id] = struct{}{}
	}

	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to begin checkout transaction for user %s", userID)
	}

	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()

	items, err := s.orderItemsRepo.GetCartItemsForCheckoutWithTx(ctx, tx.Transaction, userID, req.CartItemIDs)
	if err != nil {
		return nil, checkoutRepoError(ctx, err)
	}

	currency := items[0].Currency
	order := &model.Order{
		UserID:        userID,
		Currency:      currency,
		Discount:      decimal.Zero,
		PaymentStatus: types.PaymentStatusPending,
		Status:        types.OrderStatusPending,
	}

	for _, item := range items {
		if item.OrderItem.Quantity < 1 || item.OrderItem.Quantity > 99 {
			return nil, ErrInvalidCheckoutRequest
		}

		if item.Currency != currency {
			return nil, httpx.ErrBadRequest
		}

		order.Subtotal = order.Subtotal.Add(item.OrderItem.TotalPrice)
	}
	order.Total = order.Subtotal

	if err := s.ordersRepo.CreateOrderWithTx(ctx, tx.Transaction, order); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to create checkout order for user %s", userID)
	}

	order.Items, err = s.orderItemsRepo.CreateOrderItemsWithTx(ctx, tx.Transaction, order.ID, items)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to create checkout order items for order %s", order.ID)
	}
	if err = s.productKeysRepo.ReserveKeysWithTx(ctx, tx.Transaction, order.Items, time.Now().Add(15*time.Minute)); err != nil {
		return nil, checkoutRepoError(ctx, err)
	}

	cartItemIDs := make([]uuid.UUID, len(items))
	for i, item := range items {
		cartItemIDs[i] = item.CartItemID
	}

	if err = s.orderItemsRepo.DeleteCheckedOutCartItemsWithTx(ctx, tx.Transaction, userID, cartItemIDs); err != nil {
		return nil, checkoutRepoError(ctx, err)
	}

	tx.CanCommit = true
	tx.End()
	return order, nil
}

func (s *orderService) GetOrderByID(ctx context.Context, orderID, userID uuid.UUID) (*model.Order, error) {
	if orderID == uuid.Nil() || userID == uuid.Nil() {
		return nil, logger.Errorf(ctx, httpx.ErrBadRequest, "Invalid order or user ID")
	}

	order, err := s.ordersRepo.GetOrderByID(ctx, userID, orderID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to load order %s for user %s", orderID, userID)
	}

	order.Items, err = s.orderItemsRepo.GetOrderItemsByOrderID(ctx, order.ID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to load order items for order %s", order.ID)
	}

	return order, nil
}

func (s *orderService) GetOrderItemsByOrderID(ctx context.Context, order *model.Order) (err error) {
	if order == nil {
		return logger.Errorf(ctx, httpx.ErrBadRequest, "Invalid order")
	}

	order.Items, err = s.orderItemsRepo.GetOrderItemsByOrderID(ctx, order.ID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to load order items for order %s", order.ID)
	}

	return nil
}

func (s *orderService) GetOrderKeys(ctx context.Context, order *model.Order, userID uuid.UUID) (model.OrderKeysResponse, error) {
	if order == nil || order.ID == uuid.Nil() || userID == uuid.Nil() || order.UserID != userID {
		return nil, logger.Errorf(ctx, httpx.ErrBadRequest, "invalid order or user ID for order keys")
	}
	if order.PaymentStatus != types.PaymentStatusPaid {
		return nil, ErrOrderNotPaid
	}

	keys, err := s.productKeysRepo.GetOrderKeys(ctx, userID, order.ID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to load keys for order %s and user %s", order.ID, userID)
	}

	response := make(model.OrderKeysResponse, 0, len(keys))
	for _, key := range keys {
		plaintext, err := DecryptDigitalKey(key.EncryptedKey, key.KeyFingerprint, s.digitalKeyEncryptionSecret)
		if err != nil {
			return nil, logger.Errorf(ctx, err, "failed to verify key %s for order item %s", key.ID, key.OrderItemID)
		}

		response = append(response, model.OrderKeyResponse{
			ID:             key.ID,
			OrderItemID:    key.OrderItemID,
			ProductOfferID: key.ProductOfferID,
			Key:            plaintext,
			Status:         key.Status,
			CreatedAt:      key.CreatedAt,
		})
	}

	return response, nil
}

func checkoutRepoError(ctx context.Context, err error) error {
	switch {
	case errors.Is(err, repo.ErrCheckoutCartItemNotFound), errors.Is(err, repo.ErrCheckoutOfferUnavailable):
		return httpx.ErrBadRequest
	case errors.Is(err, repo.ErrInsufficientStock):
		return httpx.ErrBadRequest
	default:
		return logger.Errorf(ctx, err, "checkout repository operation failed")
	}
}
