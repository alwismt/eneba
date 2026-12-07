package payment

import (
	"fmt"
	"io"
	"net/http"
	"uuid"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/internal/config"
	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/params"
)

func (c *controller) InitiatePayment(w http.ResponseWriter, r *http.Request, _ *model.LoggedInSession, order *model.Order) {
	ctx := r.Context()
	payment, err := c.paymentService.InitiatePayment(ctx, order)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to initiate payment for order %s", order.ID)
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusCreated, payment); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send payment initiation response")
	}
}

func (c *controller) GetPaymentByOrder(w http.ResponseWriter, r *http.Request, session *model.LoggedInSession, order *model.Order) {
	ctx := r.Context()
	payment, err := c.paymentService.GetPaymentByOrder(ctx, session.UserID, order.ID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to get payment for order %s", order.ID)
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusOK, payment); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send payment response")
	}
}

func (c *controller) GetPayment(w http.ResponseWriter, r *http.Request, session *model.LoggedInSession, _ *model.Order) {
	ctx := r.Context()
	paymentID, err := uuid.Parse(chi.URLParam(r, params.PaymentId))
	if err != nil || paymentID == uuid.Nil() {
		if err != nil {
			_ = logger.Errorf(ctx, err, "Failed to parse payment id")
		}
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	payment, err := c.paymentService.GetPayment(ctx, session.UserID, paymentID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to get payment %s", paymentID)
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusOK, payment); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send payment response")
	}
}

func (c *controller) StripeWebhook(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	stripeConfig, err := config.LoadStripeConfiguration()
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to load Stripe webhook configuration")
		httpx.SendError(w, err)
		return
	}

	payload, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to read Stripe webhook request")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	fmt.Println()
	fmt.Println()
	fmt.Println()
	fmt.Println("Stripe Webhook Payload:", string(payload))

	_, err = c.stripeService.HandleWebhook(ctx, payload, r.Header.Get("Stripe-Signature"), stripeConfig.WebhookSecret)
	if err != nil {
		_ = logger.Errorf(ctx, err, "Failed to process Stripe webhook")
		httpx.SendError(w, err)
		return
	}

	w.WriteHeader(http.StatusOK)
}
