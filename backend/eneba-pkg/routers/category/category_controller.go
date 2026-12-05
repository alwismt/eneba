package category

import (
	"database/sql"
	"errors"
	"net/http"
	"uuid"

	"github.com/go-chi/chi/v5"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/params"
)

func (c *controller) GetCategories(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	categories, err := c.categoryService.GetCategories(ctx)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get categories")
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, categories); err != nil {
		_ = logger.Error(ctx, err, "failed to send categories")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}

func (c *controller) GetCategoryById(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()

	idStr := chi.URLParam(r, params.CategoryId)
	id, err := uuid.Parse(idStr)
	if err != nil {
		logger.Warnf(ctx, "failed to parse categoryID: %s", idStr)
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	if id == uuid.Nil() {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	category, err := c.categoryService.GetCategoryById(ctx, id)
	if err != nil {
		_ = logger.Error(ctx, err, "failed to get category by id")
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, category); err != nil {
		_ = logger.Error(ctx, err, "failed to send category")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}

func (c *controller) GetCategoryBySlug(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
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
		if errors.Is(err, sql.ErrNoRows) {
			httpx.SendNotFound(w)
			return
		}
		httpx.SendError(w, httpx.ErrBadRequest)
		return
	}

	if err = httpx.SendJson(w, http.StatusOK, category); err != nil {
		_ = logger.Error(ctx, err, "failed to send category")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}
