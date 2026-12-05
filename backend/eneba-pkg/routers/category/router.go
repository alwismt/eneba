package category

import (
	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/internal/params"
)

func Register(r chi.Router) {
	c := new(controller).init()

	r.Route("/categories", func(r chi.Router) {
		// swagger:route GET /api/v1/categories Category GetCategories
		r.Get("/", c.GetCategories)

		// swagger:route GET /api/v1/categories/{category_id} Category GetCategoryById
		r.Get("/"+params.CategoryIdParm, c.GetCategoryById)

		// swagger:route GET /api/v1/categories/slug/{category_slug} Category GetCategoryBySlug
		r.Get("/slug/"+params.CategorySlugParm, c.GetCategoryBySlug)

		// swagger:route QUERY /api/v1/categories/slug/{category_slug}/products Category GetProductsByCategory
		r.Query("/slug/"+params.CategorySlugParm+"/products", c.GetProductsByCategory)
	})
}
