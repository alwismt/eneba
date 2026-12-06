package model

import (
	"time"
	"uuid"

	"github.com/shopspring/decimal"
)

type OrderItem struct {
	ID                uuid.UUID       `db:"id" json:"id"`
	OrderID           uuid.UUID       `db:"order_id" json:"orderId"`
	ProductOfferID    uuid.UUID       `db:"product_offer_id" json:"productOfferId"`
	ProductID         uuid.UUID       `db:"product_id" json:"productId"`
	ProductName       string          `db:"product_name" json:"productName"`
	PlatformName      string          `db:"platform_name" json:"platformName"`
	RegionName        string          `db:"region_name" json:"regionName"`
	UnitPrice         decimal.Decimal `db:"unit_price" json:"unitPrice"`
	Quantity          int             `db:"quantity" json:"quantity"`
	TotalPrice        decimal.Decimal `db:"total_price" json:"totalPrice"`
	FulfillmentStatus string          `db:"fulfillment_status" json:"fulfillmentStatus"`
	CreatedAt         time.Time       `db:"created_at" json:"createdAt"`
	UpdatedAt         time.Time       `db:"updated_at" json:"updatedAt"`
}

type OrderItems []OrderItem
