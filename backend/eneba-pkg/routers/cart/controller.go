package cart

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	cartService service.CartService
}

func (c *controller) init() *controller {
	c.cartService = app.Service().CartService
	return c
}
