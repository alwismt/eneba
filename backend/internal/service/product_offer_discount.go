package service

import (
	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/model"
)

func calculateProductOfferDiscount(offer *model.ProductOffer) {
	if offer == nil {
		return
	}
	offer.DiscountPercent = nil
	if offer.OriginalPrice == nil || offer.OriginalPrice.IsZero() || offer.OriginalPrice.Cmp(offer.Price) <= 0 {
		return
	}

	percent := offer.OriginalPrice.Sub(offer.Price).Div(*offer.OriginalPrice).Mul(decimal.NewFromInt(100)).Round(2)
	offer.DiscountPercent = &percent
}
