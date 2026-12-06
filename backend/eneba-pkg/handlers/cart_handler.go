package handlers

import (
	"database/sql"
	"errors"
	"fmt"
	"net/http"

	"uuid"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/params"
	"github.com/alwismt/eneba/internal/repo"
)

type CartItemHandlerFunc func(http.ResponseWriter, *http.Request, *model.LoggedInSession, *model.CartItem)

type cartItemHandler struct {
	cartRepo      repo.CartRepo
	cartItemsRepo repo.CartItemsRepo
	handlerFunc   CartItemHandlerFunc
}

func (h cartItemHandler) init(fn CartItemHandlerFunc) cartItemHandler {
	h.cartRepo = app.Repository().CartRepo
	h.cartItemsRepo = app.Repository().CartItemsRepo
	h.handlerFunc = fn
	return h
}

func CartItemHandler(fn CartItemHandlerFunc) cartItemHandler {
	return cartItemHandler{}.init(fn)
}

func (h cartItemHandler) ServeHTTP(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()
	itemID, err := uuid.Parse(chi.URLParam(r, params.CartItemId))
	if err != nil {
		_ = logger.Errorf(ctx, err, "invalid cart item id")
		httpx.SendError(w, fmt.Errorf("invalid cart item id"))
		return
	}

	cart, err := h.cartRepo.GetCartByUserID(ctx, s.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}
		_ = logger.Errorf(ctx, err, "failed to get cart for user %s", s.UserID)
		httpx.SendError(w, err)
		return
	}

	cartItem, err := h.cartItemsRepo.GetCartItemByID(ctx, itemID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}
		_ = logger.Errorf(ctx, err, "failed to get cart item %s", itemID)
		httpx.SendError(w, err)
		return
	}
	if cartItem.CartID != cart.ID {
		httpx.SendNotFound(w)
		return
	}

	cartItem.Cart = cart
	h.handlerFunc(w, r, s, cartItem)
}
