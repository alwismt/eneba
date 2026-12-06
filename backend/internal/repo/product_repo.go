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
}

func NewProductRepo(db *db.DatabaseConnection) ProductRepo {
	return &productRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

type productRow struct {
	model.Product

	OfferID         uuid.UUID       `db:"offer_id"`
	OfferVendorID   uuid.UUID       `db:"offer_vendor_id"`
	OfferPlatformID uuid.UUID       `db:"offer_platform_id"`
	OfferRegionID   uuid.UUID       `db:"offer_region_id"`
	OfferPrice      decimal.Decimal `db:"offer_price"`
	OfferCurrency   string          `db:"offer_currency"`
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

	return products, total, nil
}

func (r *productRepo) GetProducts(ctx context.Context, req request.ProductListRequest) (model.Products, uint, error) {
	var rows []productRow

	where, offerWhere, args := buildProductWhere(req.Filters, req.CategoryID)
	sortColumn, sortOrder, err := buildProductOrder(req.Sort)
	if err != nil {
		return nil, 0, err
	}

	total, err := getProductsCount(where, offerWhere, args, r, ctx)
	if err != nil {
		return nil, 0, err
	}

	query := fmt.Sprintf(`SELECT
			p.*,
			o.id AS offer_id,
			o.vendor_id AS offer_vendor_id,
			o.platform_id AS offer_platform_id,
			o.region_id AS offer_region_id,
			o.price AS offer_price,
			o.currency AS offer_currency
		FROM product p
		JOIN LATERAL (
			SELECT
				po.id,
				po.vendor_id,
				po.platform_id,
				po.region_id,
				po.price,
				po.currency
			FROM product_offers po
			JOIN platform pl ON pl.id = po.platform_id
			JOIN region rg ON rg.id = po.region_id
			WHERE po.product_id = p.id
			  AND po.status = 'active'
			  %s
			ORDER BY po.price ASC, po.id ASC
			LIMIT 1
		) o ON TRUE
		WHERE p.status = 'active'
		  AND p.deleted_at IS NULL
		  %s
		ORDER BY %s %s, p.id DESC
		LIMIT $%d OFFSET $%d`, offerWhere, where, sortColumn, sortOrder, len(args)+1, len(args)+2)

	queryArgs := append([]any{}, args...)
	queryArgs = append(queryArgs, *req.Pagination.Limit, req.Pagination.Offset())

	if err = r.roDb.SelectContext(ctx, &rows, query, queryArgs...); err != nil {
		return nil, 0, logger.Errorf(ctx, err, "failed to get products")
	}

	products := make(model.Products, 0, len(rows))
	for _, row := range rows {
		row.Product.ProductOffer = &model.ProductOffer{
			ID:         row.OfferID,
			ProductID:  row.ID,
			VendorID:   row.OfferVendorID,
			PlatformID: row.OfferPlatformID,
			RegionID:   row.OfferRegionID,
			Price:      row.OfferPrice,
			Currency:   row.OfferCurrency,
		}

		products = append(products, row.Product)
	}

	return products, total, nil
}

func getProductsCount(where string, offerWhere string, args []any, r *productRepo, ctx context.Context) (uint, error) {
	countQuery := `SELECT COUNT(*)
        FROM product p
        WHERE p.status = 'active'
          AND p.deleted_at IS NULL
          ` + where + ` AND EXISTS (
              SELECT 1
              FROM product_offers po
              JOIN platform pl ON pl.id = po.platform_id
              JOIN region rg ON rg.id = po.region_id
              WHERE po.product_id = p.id
                AND po.status = 'active'
                ` + offerWhere + ` )`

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
