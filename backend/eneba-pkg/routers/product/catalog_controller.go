package product

import (
	"net/http"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
)

func (c *controller) GetPlatforms(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	platforms, err := c.productService.GetPlatforms(ctx)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get platforms")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, platforms); err != nil {
		_ = logger.Error(ctx, err, "failed to send platforms")
	}
	return
}

func (c *controller) GetRegions(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	regions, err := c.productService.GetRegions(ctx)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get regions")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, regions); err != nil {
		_ = logger.Error(ctx, err, "failed to send regions")
	}
	return
}
