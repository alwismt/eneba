package order

import (
	"database/sql"
	"errors"
	"net/http"

	"github.com/go-playground/validator/v10"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

func (c *controller) Checkout(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()
	req := new(request.CheckoutRequest)

	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}

	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "checkout request validation failed")
		_ = httpx.SendJson(w, http.StatusBadRequest, httpx.ValidationErrorsToMap(err))
		return
	}

	order, err := c.orderService.Checkout(ctx, req, s.UserID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "failed to checkout cart")
		httpx.SendError(w, err)
		return
	}

	if err = httpx.SendJson(w, http.StatusCreated, order); err != nil {
		_ = logger.Errorf(ctx, err, "failed to send checkout response")
	}
}

func (c *controller) BuyNow(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()
	req := new(request.BuyNowRequest)

	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}

	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "buy now request validation failed")
		_ = httpx.SendJson(w, http.StatusBadRequest, httpx.ValidationErrorsToMap(err))
		return
	}

	order, err := c.orderService.BuyNow(ctx, req, s.UserID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "failed to buy product offer now")
		httpx.SendError(w, err)
		return
	}

	if err = httpx.SendJson(w, http.StatusCreated, order); err != nil {
		_ = logger.Errorf(ctx, err, "failed to send buy now response")
	}
}

func (c *controller) GetOrderByID(w http.ResponseWriter, r *http.Request, _ *model.LoggedInSession, order *model.Order) {
	ctx := r.Context()
	err := c.orderService.GetOrderItemsByOrderID(ctx, order)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}

		_ = logger.Errorf(ctx, err, "Failed to get order items for order id %s", order.ID)
		httpx.SendError(w, err)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, order); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send order response")
	}
}

func (c *controller) GetOrderKeys(w http.ResponseWriter, r *http.Request, session *model.LoggedInSession, order *model.Order) {
	ctx := r.Context()
	keys, err := c.orderService.GetOrderKeys(ctx, order, session.UserID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to get keys for order %s", order.ID)
		httpx.SendError(w, err)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, keys); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send order keys response for order %s", order.ID)
	}
}
