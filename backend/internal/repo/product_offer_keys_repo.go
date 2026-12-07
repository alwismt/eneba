package repo

import (
	"context"
	"errors"
	"fmt"
	"time"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

var ErrOrderKeysUnavailable = errors.New("reserved keys unavailable for order")

//mockery:generate: true
type ProductOfferKeysRepo interface {
	ReserveKeysWithTx(ctx context.Context, tx *sqlx.Tx, items model.OrderItems, reservedUntil time.Time) error
	MarkOrderKeysSoldWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) error
	ReleaseOrderKeysWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) error
	GetOrderKeys(ctx context.Context, userID, orderID uuid.UUID) (model.ProductOfferKeys, error)
}

type productOfferKeysRepo struct {
	roDb *sqlx.DB
}

func NewProductOfferKeysRepo(db *db.DatabaseConnection) ProductOfferKeysRepo {
	return &productOfferKeysRepo{
		roDb: db.RoDb,
	}
}

func (r *productOfferKeysRepo) ReserveKeysWithTx(ctx context.Context, tx *sqlx.Tx, items model.OrderItems,
	reservedUntil time.Time) error {
	for _, item := range items {
		existing, err := tx.ExecContext(ctx, `UPDATE product_offer_keys
			SET reserved_at = COALESCE(reserved_at, NOW()), reserved_until = $1
			WHERE order_item_id = $2 AND status = 'reserved'`, reservedUntil, item.ID)
		if err != nil {
			return logger.Errorf(ctx, err, "failed to renew key reservation for order item %s", item.ID)
		}

		reservedCount, err := existing.RowsAffected()
		if err != nil {
			return logger.Errorf(ctx, err, "failed to inspect existing key reservation for order item %s", item.ID)
		}
		if reservedCount > int64(item.Quantity) {
			return fmt.Errorf("%w: order item %s has %d reserved keys for quantity %d", ErrInsufficientStock, item.ID, reservedCount, item.Quantity)
		}

		keysNeeded := int64(item.Quantity) - reservedCount
		if keysNeeded == 0 {
			continue
		}

		query := `WITH available AS (
			SELECT id FROM product_offer_keys
			WHERE product_offer_id = $1
				AND (status = 'available' OR (status = 'reserved' AND reserved_until < NOW()))
			ORDER BY created_at, id
			LIMIT $2
			FOR UPDATE SKIP LOCKED
		)
		UPDATE product_offer_keys k
		SET status = 'reserved', reserved_at = NOW(), reserved_until = $3,
			order_item_id = $4, sold_at = NULL
		FROM available a
		WHERE k.id = a.id`

		result, err := tx.ExecContext(ctx, query, item.ProductOfferID, keysNeeded, reservedUntil, item.ID)
		if err != nil {
			return logger.Errorf(ctx, err, "failed to reserve stock for offer %s and order item %s", item.ProductOfferID, item.ID)
		}

		count, err := result.RowsAffected()
		if err != nil {
			return logger.Errorf(ctx, err, "failed to inspect stock reservation for order item %s", item.ID)
		}

		if count != keysNeeded {
			return fmt.Errorf("%w for offer %s", ErrInsufficientStock, item.ProductOfferID)
		}
	}

	return nil
}

func (r *productOfferKeysRepo) MarkOrderKeysSoldWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) error {
	var items []struct {
		ID       uuid.UUID `db:"id"`
		Quantity int       `db:"quantity"`
	}
	if err := tx.SelectContext(ctx, &items,
		`SELECT id, quantity FROM order_items WHERE order_id = $1 ORDER BY id FOR UPDATE`, orderID); err != nil {
		return logger.Errorf(ctx, err, "failed to retrieve order items to fulfill order %s", orderID)
	}
	if len(items) == 0 {
		return fmt.Errorf("%w: order %s has no items", ErrOrderKeysUnavailable, orderID)
	}

	for _, item := range items {
		result, err := tx.ExecContext(ctx, `UPDATE product_offer_keys
			SET status = 'sold', reserved_at = NULL, reserved_until = NULL, sold_at = NOW()
			WHERE order_item_id = $1 AND status = 'reserved'`, item.ID)
		if err != nil {
			return logger.Errorf(ctx, err, "failed to mark keys sold for order item %s", item.ID)
		}

		count, err := result.RowsAffected()
		if err != nil {
			return logger.Errorf(ctx, err, "failed to inspect sold keys for order item %s", item.ID)
		}

		if count != int64(item.Quantity) {
			return fmt.Errorf("%w: order item %s expected %d keys, found %d", ErrOrderKeysUnavailable, item.ID, item.Quantity, count)
		}
	}

	return nil
}

func (r *productOfferKeysRepo) ReleaseOrderKeysWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID) error {
	query := `UPDATE product_offer_keys k
		SET status = 'available', reserved_at = NULL, reserved_until = NULL, order_item_id = NULL
		FROM order_items oi
		WHERE oi.order_id = $1 AND k.order_item_id = oi.id AND k.status = 'reserved'`
	if _, err := tx.ExecContext(ctx, query, orderID); err != nil {
		return logger.Errorf(ctx, err, "failed to release reserved keys for order %s", orderID)
	}

	return nil
}

func (r *productOfferKeysRepo) GetOrderKeys(ctx context.Context, userID, orderID uuid.UUID) (model.ProductOfferKeys, error) {
	keys := make(model.ProductOfferKeys, 0)
	query := `SELECT k.id, k.order_item_id, k.product_offer_id, k.encrypted_key, k.status, k.created_at
		FROM product_offer_keys k
		JOIN order_items oi ON oi.id = k.order_item_id
		JOIN orders o ON o.id = oi.order_id
		WHERE oi.order_id = $1 AND o.user_id = $2 AND o.payment_status = 'paid' AND k.status = 'sold'
		ORDER BY oi.created_at, oi.id, k.created_at, k.id`
	if err := r.roDb.SelectContext(ctx, &keys, query, orderID, userID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get keys for order %s and user %s", orderID, userID)
	}

	for i := range keys {
		keys[i].Key = string(keys[i].EncryptedKey)
		keys[i].EncryptedKey = nil
	}

	return keys, nil
}
