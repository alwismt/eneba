package auth

import (
	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/handlers"
	"github.com/alwismt/eneba/internal/middleware"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/auth", func(r chi.Router) {
		r.Group(func(r chi.Router) {
			r.Use(middleware.RequireAllowedOrigin)
			r.Post("/register", c.Register)
			r.Post("/login", c.Login)
			r.Post("/forgot-password", c.ForgotPassword)
			r.Post("/reset-password", c.ResetPassword)
			r.Post("/logout", handlers.UserSessionHandlerFunc(c.Logout))
		})

		r.Get("/reset-password/validate", c.ValidateResetPassword)
	})
}
