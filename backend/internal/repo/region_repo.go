package repo

import (
	"context"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/model"
)

type regionRepo struct {
	roDb *sqlx.DB
}

//mockery:generate: true
type RegionRepo interface {
	GetRegions(ctx context.Context) (model.Regions, error)
}

func NewRegionRepo(db *db.DatabaseConnection) RegionRepo {
	return &regionRepo{
		roDb: db.RoDb,
	}
}

func (r *regionRepo) GetRegions(ctx context.Context) (model.Regions, error) {
	regions := make(model.Regions, 0)

	q := `SELECT
			r.id,
			r.name,
			r.code,
			COUNT(DISTINCT p.id) AS count
		FROM region r
		LEFT JOIN product_offers po
			ON po.region_id = r.id
			AND po.status = 'active'
		LEFT JOIN product p
			ON p.id = po.product_id
			AND p.status = 'active'
			AND p.deleted_at IS NULL
		GROUP BY r.id, r.name, r.code
		ORDER BY r.name ASC`

	if err := r.roDb.SelectContext(ctx, &regions, q); err != nil {
		return nil, err
	}

	return regions, nil
}
