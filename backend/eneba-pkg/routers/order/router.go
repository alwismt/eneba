package order

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
	"github.com/alwismt/eneba/internal/middleware"
	"github.com/alwismt/eneba/internal/params"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/order", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAllowedOrigin)

			// route POST /api/v1/order/buy-now
			r.Post("/buy-now", handlers.UserSessionHandlerFunc(c.BuyNow))
		})
	})

	r.Route("/orders", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAllowedOrigin)

			// route POST /api/v1/orders/checkout
			r.Post("/checkout", handlers.UserSessionHandlerFunc(c.Checkout))
		})

		// route GET /api/v1/orders/{order_id}
		r.Method(http.MethodGet, "/"+params.OrderIdParm, handlers.UserSessionHandler(
			handlers.OrderHandler(c.GetOrderByID)))

		// route GET /api/v1/orders/{order_id}/keys
		r.Method(http.MethodGet, "/"+params.OrderIdParm+"/keys", handlers.UserSessionHandler(
			handlers.OrderHandler(c.GetOrderKeys)))

	})
}
