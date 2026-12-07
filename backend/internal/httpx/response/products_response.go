package response

import (
	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

type ProductsResponse struct {
	Products       model.Products  `json:"data"`
	Pagination     Pagination      `json:"pagination"`
	ProductFilters *ProductFilters `json:"filters,omitempty"`
	Sort           *SortRequest    `json:"sort,omitempty"`
}

type ProductFilters struct {
	ProductTypes []types.ProductType `json:"product_types,omitempty"`
	Platform     *string             `json:"platform,omitempty"`
	Region       *string             `json:"region,omitempty"`
	PriceMin     *decimal.Decimal    `json:"price_min,omitempty"`
	PriceMax     *decimal.Decimal    `json:"price_max,omitempty"`
}

type SortRequest struct {
	By    types.SortType  `json:"by,omitempty"`
	Order types.SortOrder `json:"order,omitempty"`
}
