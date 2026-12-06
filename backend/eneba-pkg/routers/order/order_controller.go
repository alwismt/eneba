package order

import (
	"net/http"

	"github.com/go-playground/validator/v10"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

func (c *controller) Checkout(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	req := new(request.CheckoutRequest)
	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}
	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "checkout request validation failed")
		_ = httpx.SendJson(w, http.StatusBadRequest, httpx.ValidationErrorsToMap(err))
		return
	}
	order, err := c.orderService.Checkout(ctx, req, s.UserID)
	if err != nil {
		_ = logger.Errorf(ctx, err, "failed to checkout cart")
		httpx.SendError(w, err)
		return
	}
	if err := httpx.SendJson(w, http.StatusCreated, order); err != nil {
		_ = logger.Errorf(ctx, err, "failed to send checkout response")
	}
}
