package repo

import (
	"context"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

type platformRepo struct {
	roDb *sqlx.DB
}

//mockery:generate: true
type PlatformRepo interface {
	GetPlatforms(ctx context.Context) (model.Platforms, error)
}

func NewPlatformRepo(db *db.DatabaseConnection) PlatformRepo {
	return &platformRepo{
		roDb: db.RoDb,
	}
}

func (r *platformRepo) GetPlatforms(ctx context.Context) (model.Platforms, error) {
	platforms := make(model.Platforms, 0)

	q := `SELECT
            pl.id,
            pl.name,
            COUNT(DISTINCT p.id) AS count
        FROM platform pl
        LEFT JOIN product_offers po
            ON po.platform_id = pl.id
           AND po.status = 'active'
        LEFT JOIN product p
            ON p.id = po.product_id
           AND p.status = 'active'
           AND p.deleted_at IS NULL
        GROUP BY pl.id, pl.name
        ORDER BY pl.name ASC`

	if err := r.roDb.SelectContext(ctx, &platforms, q); err != nil {
		return nil, logger.Error(ctx, err, "failed to get platforms")
	}

	return platforms, nil
}
