package handlers

import (
	"database/sql"
	"errors"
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

type OrderHandlerFunc func(http.ResponseWriter, *http.Request, *model.LoggedInSession, *model.Order)

type orderHandler struct {
	orderRepo   repo.OrdersRepo
	paymentRepo repo.PaymentRepo

	handlerFunc OrderHandlerFunc
}

func (h orderHandler) init(fn OrderHandlerFunc) orderHandler {
	h.orderRepo = app.Repository().OrdersRepo
	h.paymentRepo = app.Repository().PaymentRepo
	h.handlerFunc = fn

	return h
}

func OrderHandler(fn OrderHandlerFunc) orderHandler {
	return orderHandler{}.init(fn)
}

func (h orderHandler) ServeHTTP(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	orderID, err := uuid.Parse(chi.URLParam(r, params.OrderId))
	if err != nil && chi.URLParam(r, params.PaymentId) != "" {
		paymentID, paymentErr := uuid.Parse(chi.URLParam(r, params.PaymentId))
		if paymentErr == nil && paymentID != uuid.Nil() {
			payment, getPaymentErr := h.paymentRepo.GetPaymentByID(ctx, s.UserID, paymentID)
			if getPaymentErr != nil {
				if errors.Is(getPaymentErr, sql.ErrNoRows) {
					httpx.SendNotFound(w)
					return
				}
				_ = logger.Errorf(ctx, getPaymentErr, "Failed to get payment %s", paymentID)
				httpx.SendError(w, getPaymentErr)
				return
			}
			orderID = payment.OrderID
			err = nil
		}
	}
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

	order, err := h.orderRepo.GetOrderByID(ctx, s.UserID, orderID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}

		_ = logger.Errorf(ctx, err, "Failed to get order %s", orderID)
		httpx.SendError(w, err)
		return
	}

	h.handlerFunc(w, r, s, order)
}
