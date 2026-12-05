package product

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/internal/handlers"
	"github.com/alwismt/eneba/internal/params"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/products", func(r chi.Router) {
		// swagger:route QUERY /api/v1/product Product GetProducts
		r.Query("/", c.GetProducts)

		// swagger:route GET /api/v1/products/{product_slug} Product GetProductBySlug
		r.Method(http.MethodGet, "/"+params.ProductSlugParm, handlers.ProductHandler(c.GetProductBySlug))

		// swagger:route GET /api/v1/products/{product_slug}/offers Product GetProductOffers
		r.Method(http.MethodGet, "/"+params.ProductSlugParm+"/offers", handlers.ProductHandler(c.GetProductOffers))

	})
}
