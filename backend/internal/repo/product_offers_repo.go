package repo

import (
	"context"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

type productOffersRepo struct {
	//rwDb *sqlx.DB
	roDb *sqlx.DB
}

//mockery:generate: true
type ProductOffersRepo interface {
	GetProductOffers(ctx context.Context, productID uuid.UUID, platform, region string) (model.ProductOffers, error)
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

	VendorName               string                   `db:"vendor_name"`
	VendorSlug               string                   `db:"vendor_slug"`
	VendorUserID             uuid.UUID                `db:"vendor_user_id"`
	VendorType               types.VendorType         `db:"vendor_type"`
	VendorCountryCode        string                   `db:"vendor_country_code"`
	VendorStatus             types.VendorStatus       `db:"vendor_status"`
	VendorVerificationStatus types.VerificationStatus `db:"vendor_verification_status"`
}

func (r *productOffersRepo) GetProductOffers(ctx context.Context, productID uuid.UUID, platform, region string) (model.ProductOffers, error) {
	var rows []productOfferRow

	q := `SELECT
			po.*,
			(SELECT COUNT(*) FROM product_offer_keys pok
			 WHERE pok.product_offer_id = po.id AND pok.status = 'available') AS qnt,
			pl.name AS platform_name,
			r.name AS region_name,
			r.code AS region_code,
			vp.user_id AS vendor_user_id,
			vp.vendor_name AS vendor_name,
			vp.slug AS vendor_slug,
			vp.vendor_type AS vendor_type,
			vp.country_code AS vendor_country_code,
			vp.status AS vendor_status,
			vp.verification_status AS vendor_verification_status
		FROM product_offers po
		JOIN platform pl ON pl.id = po.platform_id
		JOIN region r ON r.id = po.region_id
		JOIN vendor_profile vp ON vp.id = po.vendor_id
		WHERE po.product_id = $1
		  AND po.status = 'active'
		  AND ($2 = '' OR pl.name = $2)
		  AND ($3 = '' OR r.code = $3)
		ORDER BY po.price ASC, po.id ASC`

	if err := r.roDb.SelectContext(ctx, &rows, q, productID, platform, region); err != nil {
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

		row.ProductOffer.Vendor = &model.VendorProfile{
			ID:                 row.VendorID,
			UserID:             row.VendorUserID,
			Name:               row.VendorName,
			Slug:               row.VendorSlug,
			Type:               row.VendorType,
			CountryCode:        row.VendorCountryCode,
			Status:             row.VendorStatus,
			VerificationStatus: row.VendorVerificationStatus,
		}

		offers = append(offers, row.ProductOffer)
	}

	return offers, nil
}
