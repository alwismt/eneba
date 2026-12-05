package request

type PaginationRequest struct {
	Page  *uint `json:"page,omitempty"`
	Limit *uint `json:"limit,omitempty"`
}

const (
	defaultPage  uint = 1
	defaultLimit uint = 20
	maxLimit     uint = 100
)

func (p *PaginationRequest) Normalize() {
	if p.Page == nil || *p.Page == 0 {
		p.Page = new(uint)
		*p.Page = defaultPage
	}

	if p.Limit == nil || *p.Limit == 0 {
		p.Limit = new(uint)
		*p.Limit = defaultLimit
	} else if *p.Limit > maxLimit {
		*p.Limit = maxLimit
	}

	return
}

func (p *PaginationRequest) Offset() uint {
	return (*p.Page - 1) * (*p.Limit)
}
