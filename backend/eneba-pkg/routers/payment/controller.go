package payment

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	paymentService service.PaymentService
	stripeService  service.StripeService
}

func (c *controller) init() *controller {
	c.paymentService = app.Service().PaymentService
	c.stripeService = app.Service().StripeService
	return c
}
