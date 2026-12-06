package handlers

import (
	"net/http"
	"uuid"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/params"
	"github.com/alwismt/eneba/internal/repo"
)

type ProductHandlerFunc func(http.ResponseWriter, *http.Request, *model.Product)

type productHandler struct {
	productRepo repo.ProductRepo

	handlerFunc ProductHandlerFunc
}

func (h productHandler) init(fn ProductHandlerFunc) productHandler {
	h.productRepo = app.Repository().ProductRepo
	h.handlerFunc = fn

	return h
}

func ProductHandler(fn ProductHandlerFunc) http.Handler {
	return productHandler{}.init(fn)
}

func (h productHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	var product *model.Product
	var err error

	if slug := chi.URLParam(r, params.ProductSlug); slug != "" {
		if !params.SlugRegex.MatchString(slug) {
			httpx.SendError(w, httpx.ErrBadRequest)
			return
		}
		product, err = h.productRepo.GetProductBySlug(ctx, slug)
	} else {
		productID, parseErr := uuid.Parse(chi.URLParam(r, params.ProductId))
		if parseErr != nil {
			httpx.SendError(w, httpx.ErrBadRequest)
			return
		}
		product, err = h.productRepo.GetProductByID(ctx, productID)
	}

	if err != nil {
		_ = logger.Error(ctx, err, "failed to get product")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	h.handlerFunc(w, r, product)
}
