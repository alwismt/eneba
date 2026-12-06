package service

import (
	"context"
	"errors"
	"math"
	"uuid"

	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/repo"
)

var ErrInvalidCartRequest = errors.New("invalid cart request")

//mockery:generate: true
type CartService interface {
	AddToCart(ctx context.Context, req *request.AddToCartRequest, userID uuid.UUID) error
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
