package types

type SortType string
type SortOrder string

const (
	SortTypePrice     SortType = "price"
	SortTypeCreatedAt SortType = "created_at"
	SortTypeName      SortType = "name"
	SortTypeBestDeals SortType = "best_deals"

	SortOrderAsc  SortOrder = "asc"
	SortOrderDesc SortOrder = "desc"
)
