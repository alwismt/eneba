package payment

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	orderService service.OrderService
}

func (c *controller) init() *controller {
	c.orderService = app.Service().OrderService
	return c
}
