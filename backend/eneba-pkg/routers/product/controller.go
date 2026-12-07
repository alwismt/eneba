package product

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	productService       service.ProductService
	searchService        service.SearchService
	productOffersService service.ProductOffersService
}

func (c *controller) init() *controller {
	c.productService = app.Service().ProductService
	c.searchService = app.Service().SearchService
	c.productOffersService = app.Service().ProductOffersService

	return c
}
