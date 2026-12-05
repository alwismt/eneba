package product

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	productService       service.ProductService
	productOffersService service.ProductOffersService
}

func (c *controller) init() *controller {
	c.productService = app.Service().ProductService
	c.productOffersService = app.Service().ProductOffersService

	return c
}
