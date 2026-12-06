package routers

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/routers/auth"
	"github.com/alwismt/eneba/eneba-pkg/routers/cart"
	"github.com/alwismt/eneba/eneba-pkg/routers/category"
	"github.com/alwismt/eneba/eneba-pkg/routers/order"
	"github.com/alwismt/eneba/eneba-pkg/routers/payment"
	"github.com/alwismt/eneba/eneba-pkg/routers/product"
	"github.com/alwismt/eneba/eneba-pkg/routers/status"
	"github.com/alwismt/eneba/eneba-pkg/routers/user"
	"github.com/alwismt/eneba/internal/middleware"
)

func CreateHandler() http.Handler {
	r := chi.NewRouter()

	r.Route("/api/v1", func(r chi.Router) {
		registerRoutes(r)

	})
	return registerHandlers(r)
}

func registerRoutes(r chi.Router) {
	auth.Register(r)
	status.Register(r)
	category.Register(r)
	product.Register(r)
	user.Register(r)
	cart.Register(r)
	order.Register(r)
	payment.Register(r)
}

func registerHandlers(h http.Handler) http.Handler {
	corsMw := middleware.CORSMiddleware()
	headersMw := middleware.HeadersMiddleware()
	return headersMw(corsMw(h))
}
