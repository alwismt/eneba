package cart

import (
	"net/http"

	"github.com/go-playground/validator/v10"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

func (c *controller) AddToCart(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	// Todo :: Follow this instructions to implement the AddToCart function

	// Get the cart items request DTO from httpx/request (create a new one )

	// decode using  httpx.MustDecodeJson

	// then validate

	//if err := validator.New().Struct(req); err != nil {
	//	_ = logger.Errorf(ctx, err, "Validation error")
	//	fieldErrors := httpx.ValidationErrorsToMap(err)
	//	_ = httpx.SendJson(w, http.StatusBadRequest, fieldErrors)
	//	return
	//}

	// then call the cart serive
	//if err := c.cartService.AddToCart(ctx, req, s.User); err != nil {
	//	_ = logger.Errorf(ctx, err, "Failed to add to cart")
	//	_ = httpx.SendJson(w, http.StatusBadRequest, "Failed to add to cart")
	//	return
	//}

	// return success
	req := new(request.AddToCartRequest)
	if err := httpx.MustDecodeJson(w, r, req); err != nil {
		return
	}
	if err := validator.New().Struct(req); err != nil {
		_ = logger.Errorf(ctx, err, "Validation error")
		fieldErrors := httpx.ValidationErrorsToMap(err)
		_ = httpx.SendJson(w, http.StatusBadRequest, fieldErrors)
		return
	}
	if err := c.cartService.AddToCart(ctx, req, s.UserID); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to add to cart")
		httpx.SendError(w, err)
		return
	}

	if err := httpx.SendJson(w, http.StatusCreated, "success"); err != nil {
		_ = logger.Errorf(ctx, err, "Failed to send success")
	}

	return
}
