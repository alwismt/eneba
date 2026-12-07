package payment

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
	"github.com/alwismt/eneba/internal/middleware"
	"github.com/alwismt/eneba/internal/params"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/payments", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAllowedOrigin)

			// route POST /api/v1/payments/order/{order_id}
			r.Method(http.MethodPost, "/order/"+params.OrderIdParm, handlers.UserSessionHandler(
				handlers.OrderHandler(c.InitiatePayment)))
		})

		// route GET /api/v1/payments/order/{order_id}
		r.Method(http.MethodGet, "/order/"+params.OrderIdParm, handlers.UserSessionHandler(
			handlers.OrderHandler(c.GetPaymentByOrder)))

		// route GET /api/v1/payments/{payment_id}
		r.Method(http.MethodGet, "/"+params.PaymentIdParm, handlers.UserSessionHandler(
			handlers.OrderHandler(c.GetPayment)))

		// route POST /api/v1/payments/stripe/webhook
		r.Post("/stripe/webhook", c.StripeWebhook)

	})
}
