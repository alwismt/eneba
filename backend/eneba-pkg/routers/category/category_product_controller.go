package category

import (
	"net/http"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/params"
)

func (c *controller) GetProductsByCategory(w http.ResponseWriter, r *http.Request) {
	req := new(request.ProductListRequest)
	ctx := r.Context()

	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to decode body")
		return
	}

	req.Pagination.Normalize()
	if err := req.Sort.Normalize(); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to normalize sort")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	slug := chi.URLParam(r, params.CategorySlug)
	if slug == "" {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	if !params.SlugRegex.MatchString(slug) {
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	category, err := c.categoryService.GetCategoryBySlug(ctx, slug)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get category by slug")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	products, err := c.productService.GetProductByCategory(ctx, category.ID, *req)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get products by category")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, products); err != nil {
		_ = logger.Error(ctx, err, "failed to send products")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}
