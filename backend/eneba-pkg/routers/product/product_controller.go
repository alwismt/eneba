package product

import (
	"net/http"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

func (c *controller) GetProducts(w http.ResponseWriter, r *http.Request) {
	c.listProducts(w, r, false)
}

func (c *controller) SearchProducts(w http.ResponseWriter, r *http.Request) {
	c.listProducts(w, r, true)
}

func (c *controller) listProducts(w http.ResponseWriter, r *http.Request, recordSearch bool) {
	ctx := r.Context()

	req := new(request.ProductListRequest)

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

	products, err := c.productService.GetProducts(ctx, *req)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get products")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}
	if recordSearch {
		if err := c.searchService.RecordSearch(ctx, req.Query); err != nil {
			_ = logger.Error(ctx, err, "failed to record product search")
		}
	}

	if err = httpx.SendJson(w, http.StatusOK, products); err != nil {
		_ = logger.Error(ctx, err, "failed to send products")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}

func (c *controller) GetTrendingSearches(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	searches, err := c.searchService.GetTrendingSearches(ctx)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get trending searches")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}
	if err = httpx.SendJson(w, http.StatusOK, searches); err != nil {
		_ = logger.Error(ctx, err, "failed to send trending searches")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
}

func (c *controller) GetProduct(w http.ResponseWriter, r *http.Request, product *model.Product) {
	ctx := r.Context()

	if err := httpx.SendJson(w, http.StatusOK, product); err != nil {
		_ = logger.Error(ctx, err, "failed to send product")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}

func (c *controller) GetProductOffers(w http.ResponseWriter, r *http.Request, product *model.Product) {
	ctx := r.Context()

	query := r.URL.Query()
	offers, err := c.productOffersService.GetProductOffers(ctx, product.ID, query.Get("platform"), query.Get("region"))
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get offers by product")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, offers); err != nil {
		_ = logger.Error(ctx, err, "failed to send offers")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}
