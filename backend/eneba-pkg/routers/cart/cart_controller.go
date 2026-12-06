package cart

import (
	"context"
	"errors"
	"net/http"

	"github.com/go-playground/validator/v10"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

func (c *controller) AddToCart(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	req := new(request.AddToCartRequest)

	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}
	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "Validation error")
		fieldErrors := httpx.ValidationErrorsToMap(err)
		_ = httpx.SendJson(w, http.StatusBadRequest, fieldErrors)
		return
	}
	if err := c.cartService.AddToCart(ctx, req, s.UserID); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to add to cart")
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusCreated, "success"); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send success")
	}

	return
}

func (c *controller) GetCart(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	cartResponse, err := c.cartService.GetCartItems(ctx, s.UserID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to get items")
		httpx.SendError(w, err)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, cartResponse); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send cart response")
		return
	}

	return
}

func (c *controller) UpdateCartItem(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession, cartItem *model.CartItem) {
	ctx := r.Context()
	req := new(request.UpdateCartItemRequest)
	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}

	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "Validation error")
		_ = httpx.SendJson(w, http.StatusBadRequest, httpx.ValidationErrorsToMap(err))
		return
	}

	if err := c.cartService.UpdateCartItem(ctx, cartItem.ID, s.UserID, req); err != nil {
		writeCartItemError(w, ctx, err)
		return
	}
	if err := httpx.SendJson(w, http.StatusOK, "success"); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send cart item update response")
	}
}

func (c *controller) DeleteCartItem(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession, cartItem *model.CartItem) {
	ctx := r.Context()
	if err := c.cartService.DeleteCartItem(ctx, cartItem.ID, s.UserID); err != nil {
		writeCartItemError(w, ctx, err)
		return
	}
	if err := httpx.SendJson(w, http.StatusOK, "success"); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send cart item deletion response")
	}
}

func (c *controller) DeleteCart(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()
	if err := c.cartService.DeleteCart(ctx, s.UserID); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to clear cart")
		httpx.SendError(w, err)
		return
	}
	if err := httpx.SendJson(w, http.StatusOK, "success"); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send cart deletion response")
	}
}

func writeCartItemError(w http.ResponseWriter, ctx context.Context, err error) {
	if errors.Is(err, repo.ErrCartItemNotFound) {
		httpx.SendNotFound(w)
		return
	}
	_ = logger.Errorf(ctx, err, "Failed to modify cart item")
	httpx.SendError(w, err)
}
