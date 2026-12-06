package repo

import (
	"context"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/jmoiron/sqlx"
)

//mockery:generate: true
type OrdersRepo interface {
	CreateOrderWithTx(ctx context.Context, tx *sqlx.Tx, order *model.Order) error
}

type ordersRepo struct{ rwDb *sqlx.DB }

func NewOrdersRepo(db *db.DatabaseConnection) OrdersRepo { return &ordersRepo{rwDb: db.RwDb} }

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
