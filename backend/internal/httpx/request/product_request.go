package request

import (
	"fmt"
	"uuid"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/types"
)

type ProductListRequest struct {
	Query      string            `json:"query,omitempty"`
	Filters    ProductFilters    `json:"filters"`
	Pagination PaginationRequest `json:"pagination"`
	Sort       SortRequest       `json:"sort"`
	CategoryID *uuid.UUID        `json:"category_id,omitempty"`
}

type ProductFilters struct {
	//Search       *string             `json:"search,omitempty"`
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

func (s *SortRequest) Normalize() error {
	if s.By == "" {
		s.By = types.SortTypeCreatedAt
	}

	if s.Order == "" {
		s.Order = types.SortOrderDesc
	}

	switch s.By {
	case types.SortTypeCreatedAt, types.SortTypeName, types.SortTypeBestDeals:
	default:
		return fmt.Errorf("invalid sort field: %s", s.By)
	}
	if s.By == types.SortTypeBestDeals {
		s.Order = types.SortOrderDesc
	}

	switch s.Order {
	case types.SortOrderAsc, types.SortOrderDesc:
	default:
		return fmt.Errorf("invalid sort order: %s", s.Order)
	}

	return nil
}
