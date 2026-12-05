package repo

import (
	"context"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

type productOffersRepo struct {
	//rwDb *sqlx.DB
	roDb *sqlx.DB
}

//mockery:generate: true
type ProductOffersRepo interface {
	GetProductOffers(ctx context.Context, productID uuid.UUID) (model.ProductOffers, error)
}

func NewProductOffersRepo(db *db.DatabaseConnection) ProductOffersRepo {
	return &productOffersRepo{
		//rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

type productOfferRow struct {
	model.ProductOffer

	PlatformID   uuid.UUID `db:"platform_id"`
	PlatformName string    `db:"platform_name"`

	RegionID   uuid.UUID `db:"region_id"`
	RegionName string    `db:"region_name"`
	RegionCode string    `db:"region_code"`
}

func (r *productOffersRepo) GetProductOffers(ctx context.Context, productID uuid.UUID) (model.ProductOffers, error) {
	var rows []productOfferRow

	q := `SELECT
			po.*,
			pl.name AS platform_name,
			r.name AS region_name,
			r.code AS region_code
		FROM product_offers po
		JOIN platform pl ON pl.id = po.platform_id
		JOIN region r ON r.id = po.region_id
		WHERE po.product_id = $1
		  AND po.status = 'active'
		ORDER BY po.price ASC, po.id ASC`

	if err := r.roDb.SelectContext(ctx, &rows, q, productID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get product offers for product %s", productID)
	}

	offers := make(model.ProductOffers, 0, len(rows))

	for _, row := range rows {
		row.ProductOffer.PlatformID = row.PlatformID
		row.ProductOffer.RegionID = row.RegionID

		row.ProductOffer.Platform = &model.Platform{
			ID:   row.PlatformID,
			Name: row.PlatformName,
		}

		row.ProductOffer.Region = &model.Region{
			ID:   row.RegionID,
			Name: row.RegionName,
			Code: row.RegionCode,
		}

		offers = append(offers, row.ProductOffer)
	}

	return offers, nil
}
