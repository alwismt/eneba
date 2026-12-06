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
type OrdersRepo interface {
	CreateOrderWithTx(ctx context.Context, tx *sqlx.Tx, order *model.Order) error
	GetOrderByID(ctx context.Context, userID, orderID uuid.UUID) (*model.Order, error)
}

type ordersRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewOrdersRepo(db *db.DatabaseConnection) OrdersRepo {
	return &ordersRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *ordersRepo) CreateOrderWithTx(ctx context.Context, tx *sqlx.Tx, order *model.Order) error {
	q := `INSERT INTO orders (user_id, currency, subtotal, discount, total)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, status, payment_status, created_at, updated_at`

	err := tx.QueryRowxContext(ctx, q, order.UserID, order.Currency, order.Subtotal, order.Discount, order.Total).
		Scan(&order.ID, &order.Status, &order.PaymentStatus, &order.CreatedAt, &order.UpdatedAt)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to create order for user %s", order.UserID)
	}

	return nil
}

func (r *ordersRepo) GetOrderByID(ctx context.Context, userID, orderID uuid.UUID) (*model.Order, error) {
	order := new(model.Order)
	q := `SELECT id, user_id, status, payment_status, currency, subtotal, discount, total, created_at, updated_at
		FROM orders
		WHERE id = $1 AND user_id = $2`

	if err := r.roDb.GetContext(ctx, order, q, orderID, userID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get order %s for user %s", orderID, userID)
	}

	return order, nil
}
