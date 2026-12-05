package category

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	categoryService service.CategoryService
	productService  service.ProductService
}

func (c *controller) init() *controller {
	c.productService = app.Service().ProductService
	c.categoryService = app.Service().CategoryService
	return c
}
