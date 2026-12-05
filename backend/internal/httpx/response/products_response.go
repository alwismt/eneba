package response

import "github.com/alwismt/eneba/internal/model"

type ProductsResponse struct {
	Products   model.Products `json:"data"`
	Pagination Pagination     `json:"pagination"`
}
