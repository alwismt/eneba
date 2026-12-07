package repo

import (
	"context"
	"database/sql"
	"errors"
	"uuid"

	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"
	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

var (
	ErrCheckoutCartItemNotFound = errors.New("checkout cart item not found")
	ErrBuyNowOfferNotFound      = errors.New("buy now offer not found")
	ErrCheckoutOfferUnavailable = errors.New("checkout offer unavailable")
	ErrInsufficientStock        = errors.New("insufficient stock")
)

type CheckoutItem struct {
	CartItemID uuid.UUID
	Currency   string
	OrderItem  model.OrderItem
}

//mockery:generate: true
type OrderItemsRepo interface {
	GetOrderItemsByOrderID(ctx context.Context, orderID uuid.UUID) (model.OrderItems, error)
	GetCartItemsForCheckoutWithTx(ctx context.Context, tx *sqlx.Tx, userID uuid.UUID, cartItemIDs []uuid.UUID) ([]CheckoutItem, error)
	GetOfferForBuyNowWithTx(ctx context.Context, tx *sqlx.Tx, offerID uuid.UUID, quantity int) (CheckoutItem, error)
	CreateOrderItemsWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID, items []CheckoutItem) (model.OrderItems, error)
	DeleteCheckedOutCartItemsWithTx(ctx context.Context, tx *sqlx.Tx, userID uuid.UUID, cartItemIDs []uuid.UUID) error
}

type orderItemsRepo struct {
	roDb *sqlx.DB
}

func NewOrderItemsRepo(db *db.DatabaseConnection) OrderItemsRepo {
	return &orderItemsRepo{
		roDb: db.RoDb,
	}
}

func (r *orderItemsRepo) GetOrderItemsByOrderID(ctx context.Context, orderID uuid.UUID) (model.OrderItems, error) {
	items := make(model.OrderItems, 0)
	q := `SELECT id, order_id, product_offer_id, product_id, product_name, platform_name, region_name,
		unit_price, quantity, total_price, fulfillment_status, created_at, updated_at
		FROM order_items
		WHERE order_id = $1
		ORDER BY created_at, id`

	if err := r.roDb.SelectContext(ctx, &items, q, orderID); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get order items for order %s", orderID)
	}

	return items, nil
}

type checkoutItemRow struct {
	CartItemID  uuid.UUID       `db:"cart_item_id"`
	Quantity    int             `db:"quantity"`
	OfferID     uuid.UUID       `db:"product_offer_id"`
	ProductID   uuid.UUID       `db:"product_id"`
	Price       decimal.Decimal `db:"unit_price"`
	Currency    string          `db:"currency"`
	OfferStatus string          `db:"offer_status"`
	Name        string          `db:"product_name"`
	Platform    string          `db:"platform_name"`
	Region      string          `db:"region_name"`
}

func (r *orderItemsRepo) GetCartItemsForCheckoutWithTx(ctx context.Context, tx *sqlx.Tx, userID uuid.UUID,
	cartItemIDs []uuid.UUID) ([]CheckoutItem, error) {
	q := `
		SELECT
			ci.id AS cart_item_id,
			ci.quantity,
			po.id AS product_offer_id,
			po.product_id,
			po.price AS unit_price,
			po.currency,
			po.status AS offer_status,
			p.name AS product_name,
			pl.name AS platform_name,
			r.name AS region_name
		FROM carts c
		JOIN cart_items ci ON ci.cart_id = c.id
		JOIN product_offers po ON po.id = ci.offer_id
		JOIN product p ON p.id = po.product_id
		JOIN platform pl ON pl.id = po.platform_id
		JOIN region r ON r.id = po.region_id
		WHERE c.user_id = $1
	`

	args := []any{userID}

	if len(cartItemIDs) > 0 {
		ids := make([]string, len(cartItemIDs))

		for i, id := range cartItemIDs {
			ids[i] = id.String()
		}

		q += ` AND ci.id = ANY($2::uuid[])`
		args = append(args, pq.Array(ids))
	}

	q += ` ORDER BY ci.id FOR UPDATE OF ci, po`

	var rows []checkoutItemRow

	if err := tx.SelectContext(ctx, &rows, q, args...); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to load checkout cart items for user %s", userID)
	}

	if len(rows) == 0 || (len(cartItemIDs) > 0 && len(rows) != len(cartItemIDs)) {
		return nil, ErrCheckoutCartItemNotFound
	}

	items := make([]CheckoutItem, 0, len(rows))

	for _, row := range rows {
		if row.OfferStatus != "active" {
			return nil, ErrCheckoutOfferUnavailable
		}

		items = append(items, CheckoutItem{
			CartItemID: row.CartItemID,
			Currency:   row.Currency,
			OrderItem: model.OrderItem{
				ProductOfferID: row.OfferID,
				ProductID:      row.ProductID,
				ProductName:    row.Name,
				PlatformName:   row.Platform,
				RegionName:     row.Region,
				UnitPrice:      row.Price,
				Quantity:       row.Quantity,
				TotalPrice: row.Price.Mul(
					decimal.NewFromInt(int64(row.Quantity)),
				),
			},
		})
	}

	return items, nil
}

func (r *orderItemsRepo) GetOfferForBuyNowWithTx(ctx context.Context, tx *sqlx.Tx, offerID uuid.UUID,
	quantity int) (CheckoutItem, error) {
	var row checkoutItemRow
	q := `SELECT
		po.id AS product_offer_id,
		po.product_id,
		po.price AS unit_price,
		po.currency,
		po.status AS offer_status,
		p.name AS product_name,
		pl.name AS platform_name,
		r.name AS region_name
	FROM product_offers po
	JOIN product p ON p.id = po.product_id
	JOIN platform pl ON pl.id = po.platform_id
	JOIN region r ON r.id = po.region_id
	WHERE po.id = $1
	FOR UPDATE OF po`

	if err := tx.GetContext(ctx, &row, q, offerID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return CheckoutItem{}, ErrBuyNowOfferNotFound
		}
		return CheckoutItem{}, logger.Errorf(ctx, err, "failed to load product offer %s for buy now", offerID)
	}
	if row.OfferStatus != "active" {
		return CheckoutItem{}, ErrCheckoutOfferUnavailable
	}

	return CheckoutItem{
		Currency: row.Currency,
		OrderItem: model.OrderItem{
			ProductOfferID: row.OfferID,
			ProductID:      row.ProductID,
			ProductName:    row.Name,
			PlatformName:   row.Platform,
			RegionName:     row.Region,
			UnitPrice:      row.Price,
			Quantity:       quantity,
			TotalPrice:     row.Price.Mul(decimal.NewFromInt(int64(quantity))),
		},
	}, nil
}

func (r *orderItemsRepo) GetCartItemsForCheckoutWithTx2(ctx context.Context, tx *sqlx.Tx, userID uuid.UUID, cartItemIDs []uuid.UUID) ([]CheckoutItem, error) {
	q := `SELECT ci.id AS cart_item_id, ci.quantity, po.id AS product_offer_id, po.product_id,
		po.price AS unit_price, po.currency, po.status AS offer_status,
		p.name AS product_name, pl.name AS platform_name, r.name AS region_name
		FROM carts c JOIN cart_items ci ON ci.cart_id = c.id
		JOIN product_offers po ON po.id = ci.offer_id
		JOIN product p ON p.id = po.product_id
		JOIN platform pl ON pl.id = po.platform_id
		JOIN region r ON r.id = po.region_id
		WHERE c.user_id = $1`

	args := []any{userID}
	if len(cartItemIDs) > 0 {
		q += ` AND ci.id = ANY($2::uuid[])`
		args = append(args, pq.Array(uuidArrayValues(cartItemIDs)))
	}

	q += ` ORDER BY ci.id FOR UPDATE OF ci, po`
	type checkoutRow struct {
		CartItemID  uuid.UUID       `db:"cart_item_id"`
		Quantity    int             `db:"quantity"`
		OfferID     uuid.UUID       `db:"product_offer_id"`
		ProductID   uuid.UUID       `db:"product_id"`
		Price       decimal.Decimal `db:"unit_price"`
		Currency    string          `db:"currency"`
		OfferStatus string          `db:"offer_status"`
		Name        string          `db:"product_name"`
		Platform    string          `db:"platform_name"`
		Region      string          `db:"region_name"`
	}

	var rows []checkoutRow
	if err := tx.SelectContext(ctx, &rows, q, args...); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to load checkout cart items for user %s", userID)
	}

	if len(rows) == 0 || (len(cartItemIDs) > 0 && len(rows) != len(cartItemIDs)) {
		return nil, ErrCheckoutCartItemNotFound
	}

	items := make([]CheckoutItem, 0, len(rows))
	for _, row := range rows {
		if row.OfferStatus != "active" {
			return nil, ErrCheckoutOfferUnavailable
		}
		items = append(items, CheckoutItem{CartItemID: row.CartItemID, Currency: row.Currency, OrderItem: model.OrderItem{
			ProductOfferID: row.OfferID, ProductID: row.ProductID, ProductName: row.Name,
			PlatformName: row.Platform, RegionName: row.Region, UnitPrice: row.Price,
			Quantity: row.Quantity, TotalPrice: row.Price.Mul(decimal.NewFromInt(int64(row.Quantity))),
		}})
	}

	return items, nil
}

func (r *orderItemsRepo) CreateOrderItemsWithTx(ctx context.Context, tx *sqlx.Tx, orderID uuid.UUID, items []CheckoutItem) (model.OrderItems, error) {
	created := make(model.OrderItems, 0, len(items))

	q := `INSERT INTO order_items (order_id, product_offer_id, product_id, product_name, platform_name, region_name, unit_price, quantity, total_price)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
		RETURNING id, fulfillment_status, created_at, updated_at`

	for _, checkoutItem := range items {
		item := checkoutItem.OrderItem
		item.OrderID = orderID
		err := tx.QueryRowxContext(ctx, q, orderID, item.ProductOfferID, item.ProductID, item.ProductName,
			item.PlatformName, item.RegionName, item.UnitPrice, item.Quantity, item.TotalPrice).
			Scan(&item.ID, &item.FulfillmentStatus, &item.CreatedAt, &item.UpdatedAt)

		if err != nil {
			return nil, logger.Errorf(ctx, err, "failed to create order item for order %s", orderID)
		}

		created = append(created, item)
	}
	return created, nil
}

func (r *orderItemsRepo) DeleteCheckedOutCartItemsWithTx(ctx context.Context, tx *sqlx.Tx, userID uuid.UUID,
	cartItemIDs []uuid.UUID) error {
	result, err := tx.ExecContext(ctx, `DELETE FROM cart_items ci USING carts c WHERE ci.cart_id = c.id AND c.user_id = $1 AND ci.id = ANY($2)`,
		userID, pq.Array(uuidArrayValues(cartItemIDs)))

	if err != nil {
		return logger.Errorf(ctx, err, "failed to remove checked out cart items for user %s", userID)
	}

	count, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect cart item deletion")
	}

	if count != int64(len(cartItemIDs)) {
		return ErrCheckoutCartItemNotFound
	}

	return nil
}

func uuidArrayValues(ids []uuid.UUID) []string {
	values := make([]string, len(ids))
	for i, id := range ids {
		values[i] = id.String()
	}
	return values
}
