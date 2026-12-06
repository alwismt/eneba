package request

import (
	"fmt"
	"uuid"

	"github.com/alwismt/eneba/internal/types"
)

type ProductListRequest struct {
	Filters    ProductFilters    `json:"filters"`
	Pagination PaginationRequest `json:"pagination"`
	Sort       SortRequest       `json:"sort"`
	CategoryID *uuid.UUID        `json:"-"`
}

type ProductFilters struct {
	//Search       *string             `json:"search,omitempty"`
	ProductTypes []types.ProductType `json:"product_types,omitempty"`
	Platform     *string             `json:"platform,omitempty"`
	Region       *string             `json:"region,omitempty"`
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
	case types.SortTypeCreatedAt, types.SortTypeName:
	default:
		return fmt.Errorf("invalid sort field: %s", s.By)
	}

	switch s.Order {
	case types.SortOrderAsc, types.SortOrderDesc:
	default:
		return fmt.Errorf("invalid sort order: %s", s.Order)
	}

	return nil
}
