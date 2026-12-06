package cart

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
	"github.com/alwismt/eneba/internal/middleware"
	"github.com/alwismt/eneba/internal/params"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/cart", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			// csrf for post-requests
			r.Use(middleware.RequireAllowedOrigin)

			// route POST /api/v1/cart/item
			r.Post("/item", handlers.UserSessionHandlerFunc(c.AddToCart))

			// route PATCH /api/v1/cart/items/{item_id}
			r.Method(http.MethodPatch, "/items/"+params.CartItemIdParm, handlers.UserSessionHandler(
				handlers.CartItemHandler(c.UpdateCartItem)))

			// route DELETE /api/v1/cart/items/{item_id}
			r.Method(http.MethodDelete, "/items/"+params.CartItemIdParm, handlers.UserSessionHandler(
				handlers.CartItemHandler(c.DeleteCartItem)))

			// route DELETE /api/v1/cart/items
			r.Delete("/items", handlers.UserSessionHandlerFunc(c.DeleteCart))
		})

		// route GET /api/v1/cart
		r.Get("/", handlers.UserSessionHandlerFunc(c.GetCart))
	})
}
