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
)

var (
	ErrOfferUnavailable  = errors.New("offer unavailable")
	ErrCartQuantityLimit = errors.New("cart item quantity limit exceeded")
)

//mockery:generate: true
type CartItemsRepo interface {
	AddOrIncrementCartItemWithTx(ctx context.Context, tx *sqlx.Tx, cartID, offerID uuid.UUID, quantity int) (*model.CartItem, error)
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
