package repo

import (
	"context"
	"fmt"
	"strings"
	"uuid"

	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"
	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

type productRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

//mockery:generate: true
type ProductRepo interface {
	GetProducts(ctx context.Context, req request.ProductListRequest) (model.Products, uint, error)
	GetProductsByCategory(ctx context.Context, category uuid.UUID, limit uint, offset uint) (model.Products, uint, error)
	GetProductBySlug(ctx context.Context, slug string) (*model.Product, error)
	GetProductByID(ctx context.Context, productID uuid.UUID) (*model.Product, error)
}

func NewProductRepo(db *db.DatabaseConnection) ProductRepo {
	return &productRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

type productRow struct {
	model.Product

	OfferID                  uuid.UUID                `db:"offer_id"`
	OfferVendorID            uuid.UUID                `db:"offer_vendor_id"`
	OfferPlatformID          uuid.UUID                `db:"offer_platform_id"`
	OfferRegionID            uuid.UUID                `db:"offer_region_id"`
	OfferPrice               decimal.Decimal          `db:"offer_price"`
	OfferOriginalPrice       *decimal.Decimal         `db:"offer_original_price"`
	OfferCurrency            string                   `db:"offer_currency"`
	OfferQnt                 uint                     `db:"offer_qnt"`
	OfferStatus              string                   `db:"offer_status"`
	OfferPlatform            string                   `db:"offer_platform"`
	OfferRegion              string                   `db:"offer_region"`
	OfferRegionCode          string                   `db:"offer_region_code"`
	VendorUserID             uuid.UUID                `db:"vendor_user_id"`
	VendorName               string                   `db:"vendor_name"`
	VendorSlug               string                   `db:"vendor_slug"`
	VendorType               types.VendorType         `db:"vendor_type"`
	VendorCountry            string                   `db:"vendor_country_code"`
	VendorStatus             types.VendorStatus       `db:"vendor_status"`
	VendorVerificationStatus types.VerificationStatus `db:"vendor_verification_status"`
}

func (r *productRepo) GetProductBySlug(ctx context.Context, slug string) (*model.Product, error) {
	product := new(model.Product)

	q := `SELECT id, name, description, slug, product_type, category_id, thumbnail, release_date, status, created_at, updated_at, deleted_at
        FROM product
        WHERE slug = $1
          AND status = 'active'
          AND deleted_at IS NULL`

	if err := r.roDb.GetContext(ctx, product, q, slug); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get product by slug")
	}
	products := model.Products{*product}
	if err := r.loadProductRelationships(ctx, products); err != nil {
		return nil, err
	}
	*product = products[0]

	return product, nil
}

func (r *productRepo) GetProductByID(ctx context.Context, productID uuid.UUID) (*model.Product, error) {
	product := new(model.Product)

	q := `SELECT id, name, description, slug, product_type, category_id, thumbnail, release_date, status, created_at, updated_at, deleted_at
		FROM product
		WHERE id = $1
		  AND status = 'active'
		  AND deleted_at IS NULL`

	if err := r.roDb.GetContext(ctx, product, q, productID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get product by id %s", productID)
	}
	products := model.Products{*product}
	if err := r.loadProductRelationships(ctx, products); err != nil {
		return nil, err
	}
	*product = products[0]

	return product, nil
}

func (r *productRepo) GetProductsByCategory(ctx context.Context, category uuid.UUID, limit uint, offset uint) (model.Products, uint, error) {
	products := make(model.Products, 0)

	q := `SELECT *
        FROM product
        WHERE category_id = $1
          AND status = 'active'
          AND deleted_at IS NULL
        ORDER BY created_at DESC, id DESC
        LIMIT $2 OFFSET $3`

	countQ := `SELECT COUNT(*)
        FROM product
        WHERE category_id = $1
          AND status = 'active'
          AND deleted_at IS NULL`

	var total uint

	if err := r.roDb.GetContext(ctx, &total, countQ, category); err != nil {
		return nil, 0, logger.Errorf(ctx, err, "failed to get products count")
	}

	if err := r.roDb.SelectContext(ctx, &products, q, category, limit, offset); err != nil {
		return nil, 0, logger.Errorf(ctx, err, "failed to get products")
	}
	if err := r.loadProductRelationships(ctx, products); err != nil {
		return nil, 0, err
	}

	return products, total, nil
}

func (r *productRepo) GetProducts(ctx context.Context, req request.ProductListRequest) (model.Products, uint, error) {
	var rows []productRow

	where, offerWhere, args := buildProductWhere(req.Filters, req.CategoryID)
	if query := strings.TrimSpace(req.Query); query != "" {
		// Escape LIKE metacharacters so the user's text is treated as a literal substring.
		searchText := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(query)
		args = append(args, "%"+searchText+"%")
		where += fmt.Sprintf(" AND (p.name ILIKE $%d ESCAPE E'\\\\'", len(args))
		args = append(args, query)
		where += fmt.Sprintf(" OR p.name %% $%d)", len(args))
	}
	sortColumn, sortOrder, err := buildProductOrder(req.Sort)
	if err != nil {
		return nil, 0, err
	}

	total, err := getProductsCount(where, offerWhere, args, r, ctx)
	if err != nil {
		return nil, 0, err
	}

	productWhere := where
	if offerWhere != "" {
		productWhere += ` AND EXISTS (
			SELECT 1 FROM product_offers po
			JOIN platform pl ON pl.id = po.platform_id
			JOIN region rg ON rg.id = po.region_id
			WHERE po.product_id = p.id AND po.status = 'active' ` + offerWhere + `)`
	}
	offerOrder := "po.price ASC, po.id ASC"
	if req.Sort.By == types.SortTypeBestDeals {
		offerOrder = `CASE
			WHEN po.original_price > po.price AND po.original_price > 0
			THEN (po.original_price - po.price) / po.original_price
			END DESC NULLS LAST, po.price ASC, po.id ASC`
	}
	query := fmt.Sprintf(`SELECT
			p.*,
			COALESCE(o.id, '00000000-0000-0000-0000-000000000000'::uuid) AS offer_id,
			COALESCE(o.vendor_id, '00000000-0000-0000-0000-000000000000'::uuid) AS offer_vendor_id,
			COALESCE(o.platform_id, '00000000-0000-0000-0000-000000000000'::uuid) AS offer_platform_id,
			COALESCE(o.region_id, '00000000-0000-0000-0000-000000000000'::uuid) AS offer_region_id,
			COALESCE(o.price, 0) AS offer_price,
			o.original_price AS offer_original_price,
			COALESCE(o.currency, '') AS offer_currency,
			COALESCE(o.qnt, 0) AS offer_qnt,
			COALESCE(o.offer_status, '') AS offer_status,
			COALESCE(o.platform_name, '') AS offer_platform,
			COALESCE(o.region_name, '') AS offer_region,
			COALESCE(o.region_code, '') AS offer_region_code,
			COALESCE(o.user_id, '00000000-0000-0000-0000-000000000000'::uuid) AS vendor_user_id,
			COALESCE(o.vendor_name, '') AS vendor_name,
			COALESCE(o.vendor_slug, '') AS vendor_slug,
			COALESCE(o.vendor_type, 'individual') AS vendor_type,
			COALESCE(o.vendor_country_code, '') AS vendor_country_code,
			COALESCE(o.vendor_status, 'pending') AS vendor_status,
			COALESCE(o.vendor_verification_status, 'pending') AS vendor_verification_status
		FROM product p
		LEFT JOIN LATERAL (
			SELECT
				po.id,
				po.vendor_id,
				po.platform_id,
				po.region_id,
				po.price,
				po.original_price,
				po.currency,
				po.status AS offer_status,
				(SELECT COUNT(*) FROM product_offer_keys pok
				 WHERE pok.product_offer_id = po.id AND pok.status = 'available') AS qnt,
				pl.name AS platform_name,
				rg.name AS region_name,
				rg.code AS region_code,
				vp.user_id,
				vp.vendor_name,
				vp.slug AS vendor_slug,
				vp.vendor_type,
				vp.country_code AS vendor_country_code,
				vp.status AS vendor_status,
				vp.verification_status AS vendor_verification_status
			FROM product_offers po
			JOIN platform pl ON pl.id = po.platform_id
			JOIN region rg ON rg.id = po.region_id
			JOIN vendor_profile vp ON vp.id = po.vendor_id
			WHERE po.product_id = p.id
			  AND po.status = 'active'
			  %s
			ORDER BY %s
			LIMIT 1
		) o ON TRUE
			WHERE p.status = 'active'
		  AND p.deleted_at IS NULL
		  %s
		ORDER BY %s %s, p.id DESC
			LIMIT $%d OFFSET $%d`, offerWhere, offerOrder, productWhere, sortColumn, sortOrder, len(args)+1, len(args)+2)

	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, *req.Pagination.Limit, req.Pagination.Offset())
	if err = r.roDb.SelectContext(ctx, &rows, query, queryArgs...); err != nil {
		return nil, 0, logger.Errorf(ctx, err, "failed to get products")
	}

	products := make(model.Products, 0, len(rows))
	for _, row := range rows {
		if row.OfferID != uuid.Nil() {
			row.Product.ProductOffer = &model.ProductOffer{
				ID:            row.OfferID,
				ProductID:     row.ID,
				VendorID:      row.OfferVendorID,
				PlatformID:    row.OfferPlatformID,
				RegionID:      row.OfferRegionID,
				Price:         row.OfferPrice,
				OriginalPrice: row.OfferOriginalPrice,
				Currency:      row.OfferCurrency,
				Qnt:           row.OfferQnt,
				Status:        row.OfferStatus,
				Platform:      &model.Platform{ID: row.OfferPlatformID, Name: row.OfferPlatform},
				Region:        &model.Region{ID: row.OfferRegionID, Name: row.OfferRegion, Code: row.OfferRegionCode},
				Vendor: &model.VendorProfile{
					ID: row.OfferVendorID, UserID: row.VendorUserID, Name: row.VendorName, Slug: row.VendorSlug,
					Type: row.VendorType, CountryCode: row.VendorCountry, Status: row.VendorStatus,
					VerificationStatus: row.VendorVerificationStatus,
				},
			}
		}

		products = append(products, row.Product)
	}
	if err := r.loadProductRelationships(ctx, products); err != nil {
		return nil, 0, err
	}

	return products, total, nil
}

func (r *productRepo) loadProductRelationships(ctx context.Context, products model.Products) error {
	if len(products) == 0 {
		return nil
	}
	ids := make([]uuid.UUID, len(products))
	index := make(map[uuid.UUID]int, len(products))
	for i := range products {
		ids[i] = products[i].ID
		index[products[i].ID] = i
		products[i].Platforms = make(model.Platforms, 0)
		products[i].Regions = make(model.Regions, 0)
	}

	platformQuery, platformArgs, err := sqlx.In(`SELECT pp.product_id, pl.id, pl.name
		FROM product_platforms pp JOIN platform pl ON pl.id = pp.platform_id
		WHERE pp.product_id IN (?) ORDER BY pl.name`, ids)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to build product platforms query")
	}
	platformQuery = r.roDb.Rebind(platformQuery)
	var platforms []struct {
		ProductID uuid.UUID `db:"product_id"`
		ID        uuid.UUID `db:"id"`
		Name      string    `db:"name"`
	}
	if err := r.roDb.SelectContext(ctx, &platforms, platformQuery, platformArgs...); err != nil {
		return logger.Errorf(ctx, err, "failed to get product platforms")
	}
	for _, platform := range platforms {
		i := index[platform.ProductID]
		products[i].Platforms = append(products[i].Platforms, model.Platform{ID: platform.ID, Name: platform.Name})
	}

	regionQuery, regionArgs, err := sqlx.In(`SELECT pr.product_id, rg.id, rg.name, rg.code
		FROM product_region pr JOIN region rg ON rg.id = pr.region_id
		WHERE pr.product_id IN (?) ORDER BY rg.name`, ids)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to build product regions query")
	}
	regionQuery = r.roDb.Rebind(regionQuery)
	var regions []struct {
		ProductID uuid.UUID `db:"product_id"`
		ID        uuid.UUID `db:"id"`
		Name      string    `db:"name"`
		Code      string    `db:"code"`
	}
	if err := r.roDb.SelectContext(ctx, &regions, regionQuery, regionArgs...); err != nil {
		return logger.Errorf(ctx, err, "failed to get product regions")
	}
	for _, region := range regions {
		i := index[region.ProductID]
		products[i].Regions = append(products[i].Regions, model.Region{ID: region.ID, Name: region.Name, Code: region.Code})
	}
	return nil
}

func getProductsCount(where string, offerWhere string, args []any, r *productRepo, ctx context.Context) (uint, error) {
	countQuery := `SELECT COUNT(*)
        FROM product p
        WHERE p.status = 'active'
          AND p.deleted_at IS NULL
          ` + where
	if offerWhere != "" {
		countQuery += ` AND EXISTS (
              SELECT 1
              FROM product_offers po
              JOIN platform pl ON pl.id = po.platform_id
              JOIN region rg ON rg.id = po.region_id
              WHERE po.product_id = p.id
                AND po.status = 'active'
                ` + offerWhere + ` )`
	}

	var total int64
	if err := r.roDb.GetContext(ctx, &total, countQuery, args...); err != nil {
		return 0, logger.Errorf(ctx, err, "failed to get products count")
	}
	return uint(total), nil
}

func buildProductWhere(filters request.ProductFilters, categoryID *uuid.UUID) (string, string, []any) {
	var (
		conditions      []string
		offerConditions []string
		args            []any
	)

	if len(filters.ProductTypes) > 0 {
		productTypes := make([]string, len(filters.ProductTypes))

		for i, t := range filters.ProductTypes {
			productTypes[i] = string(t)
		}

		args = append(args, pq.Array(productTypes))
		conditions = append(
			conditions,
			fmt.Sprintf("p.product_type = ANY($%d)", len(args)),
		)
	}

	if filters.Platform != nil {
		args = append(args, *filters.Platform)
		offerConditions = append(
			offerConditions,
			fmt.Sprintf("pl.name = $%d", len(args)),
		)
	}

	if filters.Region != nil {
		args = append(args, *filters.Region)
		offerConditions = append(
			offerConditions,
			fmt.Sprintf("rg.code = $%d", len(args)),
		)
	}

	if filters.PriceMin != nil {
		args = append(args, *filters.PriceMin)
		offerConditions = append(offerConditions, fmt.Sprintf("po.price >= $%d", len(args)))
	}

	if filters.PriceMax != nil {
		args = append(args, *filters.PriceMax)
		offerConditions = append(offerConditions, fmt.Sprintf("po.price <= $%d", len(args)))
	}

	if categoryID != nil {
		args = append(args, *categoryID)
		conditions = append(conditions, fmt.Sprintf("p.category_id = $%d", len(args)))
	}

	where := ""
	if len(conditions) > 0 {
		where = " AND " + strings.Join(conditions, " AND ")
	}

	offerWhere := ""
	if len(offerConditions) > 0 {
		offerWhere = " AND " + strings.Join(offerConditions, " AND ")
	}

	return where, offerWhere, args
}

func buildProductOrder(sort request.SortRequest) (string, string, error) {
	var column string

	switch sort.By {
	case types.SortTypeCreatedAt:
		column = "p.created_at"
	case types.SortTypeName:
		column = "p.name"
	case types.SortTypeBestDeals:
		column = `(CASE
			WHEN o.original_price > o.price AND o.original_price > 0
			THEN (o.original_price - o.price) / o.original_price
			END)`
		return column, "DESC NULLS LAST", nil
	default:
		return "", "", fmt.Errorf("unsupported sort field: %s", sort.By)
	}

	var order string

	switch sort.Order {
	case types.SortOrderAsc:
		order = "ASC"
	case types.SortOrderDesc:
		order = "DESC"
	default:
		return "", "", fmt.Errorf("unsupported sort order: %s", sort.Order)
	}

	return column, order, nil
}
