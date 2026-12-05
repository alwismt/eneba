package handlers

import (
	"net/http"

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
	slug := chi.URLParam(r, params.ProductSlug)
	if slug == "" {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	if !params.SlugRegex.MatchString(slug) {
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	ctx := r.Context()

	product, err := h.productRepo.GetProductBySlug(ctx, slug)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get product by slug")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	h.handlerFunc(w, r, product)
}
