package service

import (
	"context"
	"database/sql"
	"errors"
	"math"
	"uuid"

	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

var ErrInvalidCartRequest = errors.New("invalid cart request")

//mockery:generate: true
type CartService interface {
	AddToCart(ctx context.Context, req *request.AddToCartRequest, userID uuid.UUID) error
	GetCartItems(ctx context.Context, userID uuid.UUID) (*model.Cart, error)
	UpdateCartItem(ctx context.Context, itemID, userID uuid.UUID, req *request.UpdateCartItemRequest) error
	DeleteCartItem(ctx context.Context, itemID, userID uuid.UUID) error
	DeleteCart(ctx context.Context, userID uuid.UUID) error
}

type cartService struct {
	cartRepo        repo.CartRepo
	cartItemsRepo   repo.CartItemsRepo
	transactionRepo repo.TransactionRepo
}

func NewCartService(cartRepo repo.CartRepo, cartItemsRepo repo.CartItemsRepo, transactionRepo repo.TransactionRepo) CartService {
	return &cartService{
		cartRepo:        cartRepo,
		cartItemsRepo:   cartItemsRepo,
		transactionRepo: transactionRepo,
	}
}

func (s *cartService) AddToCart(ctx context.Context, req *request.AddToCartRequest, userID uuid.UUID) error {
	if req.OfferID == uuid.Nil() || req.Quantity == 0 || req.Quantity > math.MaxInt32 || userID == uuid.Nil() {
		return ErrInvalidCartRequest
	}

	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to begin transaction for user %s", userID)
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()

	cart, err := s.cartRepo.GetOrCreateCartWithTx(ctx, tx.Transaction, userID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to get or create cart for user %s", userID)
	}

	if _, err = s.cartItemsRepo.AddOrIncrementCartItemWithTx(ctx, tx.Transaction, cart.ID, req.OfferID, int(req.Quantity)); err != nil {
		if errors.Is(err, repo.ErrOfferUnavailable) || errors.Is(err, repo.ErrCartQuantityLimit) {
			return logger.Errorf(ctx, err, "failed to add item to cart for user %s", userID)
		}

		return logger.Errorf(ctx, err, "failed to add item to cart for user %s", userID)
	}

	tx.CanCommit = true
	tx.End()
	return nil
}

func (s *cartService) GetCartItems(ctx context.Context, userID uuid.UUID) (*model.Cart, error) {
	cart, err := s.cartRepo.GetCartByUserID(ctx, userID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return &model.Cart{UserID: userID, Items: model.CartItems{}}, nil
		}
		return nil, logger.Errorf(ctx, err, "failed to get cart for user %s", userID)
	}

	cart.Items, err = s.cartItemsRepo.GetCartItems(ctx, cart.ID)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get cart items for user %s", userID)
	}
	for i := range cart.Items {
		if cart.Items[i].Product != nil {
			calculateProductOfferDiscount(cart.Items[i].Product.ProductOffer)
		}
	}
	return cart, nil
}

func (s *cartService) UpdateCartItem(ctx context.Context, itemID, userID uuid.UUID, req *request.UpdateCartItemRequest) error {
	if itemID == uuid.Nil() || userID == uuid.Nil() || req == nil || req.Quantity == 0 || req.Quantity > 99 {
		return ErrInvalidCartRequest
	}
	if err := s.cartItemsRepo.UpdateCartItem(ctx, itemID, userID, int(req.Quantity)); err != nil {
		return logger.Errorf(ctx, err, "failed to update cart item %s for user %s", itemID, userID)
	}
	return nil
}

func (s *cartService) DeleteCartItem(ctx context.Context, itemID, userID uuid.UUID) error {
	if itemID == uuid.Nil() || userID == uuid.Nil() {
		return ErrInvalidCartRequest
	}
	if err := s.cartItemsRepo.DeleteCartItem(ctx, itemID, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to delete cart item %s for user %s", itemID, userID)
	}
	return nil
}

func (s *cartService) DeleteCart(ctx context.Context, userID uuid.UUID) error {
	if userID == uuid.Nil() {
		return ErrInvalidCartRequest
	}
	if err := s.cartItemsRepo.DeleteCartItems(ctx, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to clear cart for user %s", userID)
	}
	return nil
}
