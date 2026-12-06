package cart

import (
	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/cart", func(r chi.Router) {
		r.Post("/item", handlers.UserSessionHandlerFunc(c.AddToCart))
	})
}
