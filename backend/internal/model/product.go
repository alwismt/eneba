package model

import (
	"time"
	"uuid"

	"github.com/alwismt/eneba/internal/types"
)

type Products []Product

type Product struct {
	ID          uuid.UUID `db:"id" json:"id"`
	Name        string    `db:"name" json:"name"`
	Description *string   `db:"description" json:"description,omitempty"`
	Slug        string    `db:"slug" json:"slug"`

	ProductType types.ProductType `db:"product_type" json:"productType"`
	CategoryID  uuid.UUID         `db:"category_id" json:"categoryId"`

	Thumbnail   *string             `db:"thumbnail" json:"thumbnail,omitempty"`
	ReleaseDate *time.Time          `db:"release_date" json:"releaseDate,omitempty"`
	Status      types.ProductStatus `db:"status" json:"status"`

	CreatedAt time.Time  `db:"created_at" json:"-"`
	UpdatedAt time.Time  `db:"updated_at" json:"-"`
	DeletedAt *time.Time `db:"deleted_at" json:"-"`

	ProductOffer *ProductOffer `db:"-" json:"productOffer,omitempty"`
	//ProductOffers ProductOffers `db:"-" json:"productOffers,omitempty"`
}
