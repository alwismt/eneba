package order

import (
	"database/sql"
	"errors"
	"net/http"
	"uuid"

	"github.com/go-chi/chi/v5"
	"github.com/go-playground/validator/v10"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/params"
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
	if err := httpx.SendJson(w, http.StatusCreated, order); err != nil {
		_ = logger.Errorf(ctx, err, "failed to send checkout response")
	}
}

func (c *controller) GetOrderByID(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()
	orderID, err := uuid.Parse(chi.URLParam(r, params.OrderId))
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to parse order id")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}
	if orderID == uuid.Nil() {
		logger.Warnf(ctx, "Invalid empty order id")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	order, err := c.orderService.GetOrderByID(ctx, orderID, s.UserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}

		_ = logger.Errorf(ctx, err, "Failed to get order %s", orderID)
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusOK, order); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send order response")
	}
}
