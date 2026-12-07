package model

import (
	"time"
	"uuid"

	"github.com/shopspring/decimal"
)

type ProductOffers []ProductOffer

type ProductOffer struct {
	ID              uuid.UUID        `db:"id" json:"id"`
	ProductID       uuid.UUID        `db:"product_id" json:"productId"`
	VendorID        uuid.UUID        `db:"vendor_id" json:"vendorId"`
	PlatformID      uuid.UUID        `db:"platform_id" json:"platformId"`
	RegionID        uuid.UUID        `db:"region_id" json:"regionId"`
	Price           decimal.Decimal  `db:"price" json:"price"`
	OriginalPrice   *decimal.Decimal `db:"original_price" json:"originalPrice,omitempty"`
	DiscountPercent *decimal.Decimal `db:"-" json:"discountPercent,omitempty"`
	Currency        string           `db:"currency" json:"currency"`
	Qnt             uint             `db:"qnt" json:"qnt"`
	Status          string           `db:"status" json:"status,omitempty"`
	CreatedAt       time.Time        `db:"created_at" json:"-"`
	UpdatedAt       time.Time        `db:"updated_at" json:"-"`

	Platform *Platform      `db:"-" json:"platform,omitempty"`
	Region   *Region        `db:"-" json:"region,omitempty"`
	Vendor   *VendorProfile `db:"-" json:"vendor,omitempty"`
}
