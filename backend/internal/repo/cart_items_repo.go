package repo

import (
	"context"
	"database/sql"
	"errors"
	"time"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
	"github.com/shopspring/decimal"
)

var (
	ErrOfferUnavailable  = errors.New("offer unavailable")
	ErrCartQuantityLimit = errors.New("cart item quantity limit exceeded")
	ErrCartItemNotFound  = errors.New("cart item not found")
)

//mockery:generate: true
type CartItemsRepo interface {
	AddOrIncrementCartItemWithTx(ctx context.Context, tx *sqlx.Tx, cartID, offerID uuid.UUID, quantity int) (*model.CartItem, error)
	GetCartItems(ctx context.Context, cartID uuid.UUID) (model.CartItems, error)
	GetCartItemByID(ctx context.Context, itemID uuid.UUID) (*model.CartItem, error)
	UpdateCartItem(ctx context.Context, itemID, userID uuid.UUID, quantity int) error
	DeleteCartItem(ctx context.Context, itemID, userID uuid.UUID) error
	DeleteCartItems(ctx context.Context, userID uuid.UUID) error
}

type cartItemsRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewCartItemsRepo(db *db.DatabaseConnection) CartItemsRepo {
	return &cartItemsRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *cartItemsRepo) AddOrIncrementCartItemWithTx(ctx context.Context, tx *sqlx.Tx, cartID, offerID uuid.UUID, quantity int) (*model.CartItem, error) {
	var activeOfferID uuid.UUID

	if err := tx.QueryRowxContext(ctx, `SELECT id FROM product_offers WHERE id = $1 AND status = 'active' FOR SHARE`, offerID).Scan(&activeOfferID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, logger.Errorf(ctx, ErrOfferUnavailable, "offer id %s is not active", offerID.String())
		}
		return nil, logger.Errorf(ctx, err, "failed to check cart offer")
	}

	if activeOfferID == uuid.Nil() {
		return nil, logger.Errorf(ctx, ErrOfferUnavailable, "offer id %s is not active", offerID.String())
	}

	item := new(model.CartItem)
	q := `INSERT INTO cart_items (cart_id, offer_id, quantity)
		VALUES ($1, $2, $3)
		ON CONFLICT (cart_id, offer_id) DO UPDATE
		SET quantity = cart_items.quantity + EXCLUDED.quantity, updated_at = NOW()
		WHERE cart_items.quantity <= 2147483647 - EXCLUDED.quantity
		RETURNING id, cart_id, offer_id, quantity, created_at, updated_at`

	if err := tx.QueryRowxContext(ctx, q, cartID, offerID, quantity).StructScan(item); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, logger.Errorf(ctx, ErrCartQuantityLimit, "no rows available by cart id %s and offer id %s",
				cartID.String(), offerID.String())
		}
		return nil, logger.Errorf(ctx, err, "failed to add cart item")
	}

	return item, nil
}

type cartItemDetailsRow struct {
	model.CartItem
	ProductID          uuid.UUID           `db:"product_id"`
	ProductName        string              `db:"product_name"`
	ProductDescription *string             `db:"product_description"`
	ProductSlug        string              `db:"product_slug"`
	ProductType        types.ProductType   `db:"product_type"`
	ProductCategoryID  uuid.UUID           `db:"product_category_id"`
	ProductThumbnail   *string             `db:"product_thumbnail"`
	ProductReleaseDate *time.Time          `db:"product_release_date"`
	ProductStatus      types.ProductStatus `db:"product_status"`
	Price              decimal.Decimal     `db:"price"`
	OriginalPrice      *decimal.Decimal    `db:"original_price"`
	Currency           string              `db:"currency"`
	OfferStatus        string              `db:"offer_status"`
	PlatformID         uuid.UUID           `db:"platform_id"`
	PlatformName       string              `db:"platform_name"`
	RegionID           uuid.UUID           `db:"region_id"`
	RegionName         string              `db:"region_name"`
	RegionCode         string              `db:"region_code"`
}

func (r *cartItemsRepo) GetCartItems(ctx context.Context, cartID uuid.UUID) (model.CartItems, error) {
	var rows []cartItemDetailsRow
	q := `SELECT
			ci.id, ci.cart_id, ci.offer_id, ci.quantity, ci.created_at, ci.updated_at,
			p.id AS product_id, p.name AS product_name, p.description AS product_description,
			p.slug AS product_slug, p.product_type, p.category_id AS product_category_id,
			p.thumbnail AS product_thumbnail, p.release_date AS product_release_date, p.status AS product_status,
			po.price, po.original_price, po.currency, po.status AS offer_status,
			pl.id AS platform_id, pl.name AS platform_name,
			r.id AS region_id, r.name AS region_name, r.code AS region_code
		FROM cart_items ci
		JOIN product_offers po ON po.id = ci.offer_id
		JOIN product p ON p.id = po.product_id
		JOIN platform pl ON pl.id = po.platform_id
		JOIN region r ON r.id = po.region_id
		WHERE ci.cart_id = $1
		ORDER BY ci.created_at, ci.id`
	if err := r.roDb.SelectContext(ctx, &rows, q, cartID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get cart items for cart %s", cartID)
	}

	items := make(model.CartItems, 0, len(rows))
	for _, row := range rows {
		platform := &model.Platform{ID: row.PlatformID, Name: row.PlatformName}
		region := &model.Region{ID: row.RegionID, Name: row.RegionName, Code: row.RegionCode}
		offer := &model.ProductOffer{
			ID: row.OfferID, ProductID: row.ProductID, PlatformID: row.PlatformID, RegionID: row.RegionID,
			Price: row.Price, OriginalPrice: row.OriginalPrice, Currency: row.Currency,
			Status: row.OfferStatus, Platform: platform, Region: region,
		}
		row.CartItem.Product = &model.Product{
			ID: row.ProductID, Name: row.ProductName, Description: row.ProductDescription, Slug: row.ProductSlug,
			ProductType: row.ProductType, CategoryID: row.ProductCategoryID, Thumbnail: row.ProductThumbnail,
			ReleaseDate: row.ProductReleaseDate, Status: row.ProductStatus, ProductOffer: offer,
		}
		items = append(items, row.CartItem)
	}

	return items, nil
}

func (r *cartItemsRepo) GetCartItemByID(ctx context.Context, itemID uuid.UUID) (*model.CartItem, error) {
	item := new(model.CartItem)
	q := `SELECT id, cart_id, offer_id, quantity, created_at, updated_at
		FROM cart_items WHERE id = $1`
	if err := r.roDb.GetContext(ctx, item, q, itemID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get cart item %s", itemID)
	}
	return item, nil
}

func (r *cartItemsRepo) UpdateCartItem(ctx context.Context, itemID, userID uuid.UUID, quantity int) error {
	q := `UPDATE cart_items ci SET quantity = $1, updated_at = NOW()
		FROM carts c
		WHERE ci.id = $2 AND ci.cart_id = c.id AND c.user_id = $3`
	result, err := r.rwDb.ExecContext(ctx, q, quantity, itemID, userID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to update cart item %s", itemID)
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect cart item update")
	}
	if rowsAffected == 0 {
		return ErrCartItemNotFound
	}
	return nil
}

func (r *cartItemsRepo) DeleteCartItem(ctx context.Context, itemID, userID uuid.UUID) error {
	q := `DELETE FROM cart_items ci USING carts c
		WHERE ci.id = $1 AND ci.cart_id = c.id AND c.user_id = $2`
	result, err := r.rwDb.ExecContext(ctx, q, itemID, userID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to delete cart item %s", itemID)
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect cart item deletion")
	}
	if rowsAffected == 0 {
		return ErrCartItemNotFound
	}
	return nil
}

func (r *cartItemsRepo) DeleteCartItems(ctx context.Context, userID uuid.UUID) error {
	q := `DELETE FROM cart_items ci USING carts c
		WHERE ci.cart_id = c.id AND c.user_id = $1`
	if _, err := r.rwDb.ExecContext(ctx, q, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to clear cart for user %s", userID)
	}
	return nil
}
