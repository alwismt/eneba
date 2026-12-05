package types

type SortType string
type SortOrder string

const (
	SortTypePrice     SortType = "price"
	SortTypeCreatedAt SortType = "created_at"
	SortTypeName      SortType = "name"

	SortOrderAsc  SortOrder = "asc"
	SortOrderDesc SortOrder = "desc"
)
