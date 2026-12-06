package user

import (
	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/user", func(r chi.Router) {
		r.Get("/", handlers.UserSessionHandlerFunc(c.GetUser))
	})
}
