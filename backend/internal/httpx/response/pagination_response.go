package response

type Pagination struct {
	Page        uint `json:"page"`
	Limit       uint `json:"limit"`
	TotalItems  uint `json:"totalItems"`
	TotalPages  uint `json:"totalPages"`
	HasNext     bool `json:"hasNext"`
	HasPrevious bool `json:"hasPrevious"`
}
