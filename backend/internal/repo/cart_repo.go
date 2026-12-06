package repo

import (
	"context"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

//mockery:generate: true
type CartRepo interface {
	GetOrCreateCartWithTx(ctx context.Context, tx sqlx.QueryerContext, userID uuid.UUID) (*model.Cart, error)
	GetCartByUserID(ctx context.Context, userID uuid.UUID) (*model.Cart, error)
}

type cartRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewCartRepo(db *db.DatabaseConnection) CartRepo {
	return &cartRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *cartRepo) GetOrCreateCartWithTx(ctx context.Context, tx sqlx.QueryerContext, userID uuid.UUID) (*model.Cart, error) {
	cart := new(model.Cart)
	q := `INSERT INTO carts (user_id)
		VALUES ($1)
		ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
		RETURNING id, user_id, created_at, updated_at`

	if err := tx.QueryRowxContext(ctx, q, userID).StructScan(cart); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get or create cart")
	}

	return cart, nil
}

func (r *cartRepo) GetCartByUserID(ctx context.Context, userID uuid.UUID) (*model.Cart, error) {
	cart := new(model.Cart)
	q := `SELECT id, user_id, created_at, updated_at FROM carts WHERE user_id = $1`
	if err := r.roDb.GetContext(ctx, cart, q, userID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get cart for user %s", userID)
	}
	return cart, nil
}
