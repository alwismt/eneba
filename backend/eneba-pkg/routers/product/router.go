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
		r.Query("/search", c.SearchProducts)
		r.Get("/search/trending", c.GetTrendingSearches)

		// swagger:route GET /api/v1/products/id/{product_id} Product GetProductByID
		r.Method(http.MethodGet, "/id/"+params.ProductIdParm, handlers.ProductHandler(c.GetProduct))

		// swagger:route GET /api/v1/products/{product_slug} Product GetProductBySlug
		r.Method(http.MethodGet, "/"+params.ProductSlugParm, handlers.ProductHandler(c.GetProduct))

		// swagger:route GET /api/v1/products/{product_slug}/offers Product GetProductOffers
		r.Method(http.MethodGet, "/"+params.ProductSlugParm+"/offers", handlers.ProductHandler(c.GetProductOffers))

	})

	r.Route("/catalogs", func(r chi.Router) {
		// swagger:route GET /api/v1/catalogs/platforms Catalog GetPlatforms
		r.Get("/platforms", c.GetPlatforms)

		// swagger:route GET /api/v1/catalogs/regions Catalog Regions
		r.Get("/regions", c.GetRegions)
	})
}
