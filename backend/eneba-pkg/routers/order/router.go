package order

import (
	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
	"github.com/alwismt/eneba/internal/middleware"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/orders", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAllowedOrigin)

			// route POST /api/v1/orders/checkout
			r.Post("/checkout", handlers.UserSessionHandlerFunc(c.Checkout))
		})

		// get requests
	})
}
