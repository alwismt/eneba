package repo

import (
	"context"
	"database/sql"
	"errors"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

type categoryRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

//mockery:generate: true
type CategoryRepo interface {
	GetCategories(ctx context.Context) (model.Categories, error)
	GetCategoryById(ctx context.Context, id uuid.UUID) (*model.Category, error)
	GetCategoryBySlug(ctx context.Context, slug string) (*model.Category, error)
}

func NewCategoryRepo(db *db.DatabaseConnection) CategoryRepo {
	return &categoryRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *categoryRepo) GetCategories(ctx context.Context) (model.Categories, error) {
	categories := make(model.Categories, 0)

	q := `SELECT id, name, slug, parent_id, status, sort_order, created_at
		FROM category
		WHERE status = $1
		ORDER BY sort_order`

	if err := r.roDb.SelectContext(ctx, &categories, q, types.CategoryStatusActive); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get categories")
	}

	return categories, nil
}

func (r *categoryRepo) GetCategoryById(ctx context.Context, id uuid.UUID) (*model.Category, error) {
	category := new(model.Category)
	q := `SELECT id, name, slug, parent_id, status, sort_order, description
		FROM category
		WHERE id = $1`

	if err := r.roDb.GetContext(ctx, category, q, id); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, logger.Errorf(ctx, sql.ErrNoRows, "no rows available by id %s", id.String())
		}

		return category, logger.Errorf(ctx, err, "failed to get category by id %s", id.String())
	}

	return category, nil
}

func (r *categoryRepo) GetCategoryBySlug(ctx context.Context, slug string) (*model.Category, error) {
	category := new(model.Category)
	q := `SELECT id, name, slug, parent_id, status, sort_order, description
		FROM category
		WHERE slug = $1`

	if err := r.roDb.GetContext(ctx, category, q, slug); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, logger.Errorf(ctx, sql.ErrNoRows, "no rows available by slug %s", slug)
		}
		return category, logger.Errorf(ctx, err, "failed to get category by slug %s", slug)
	}

	return category, nil
}
