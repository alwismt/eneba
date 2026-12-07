package service

import (
	"testing"

	"github.com/shopspring/decimal"

	"github.com/alwismt/eneba/internal/model"
)

func TestCalculateProductOfferDiscount(t *testing.T) {
	originalPrice := decimal.NewFromInt(100)
	offer := model.ProductOffer{Price: decimal.NewFromInt(25), OriginalPrice: &originalPrice}

	calculateProductOfferDiscount(&offer)
	if offer.DiscountPercent == nil || !offer.DiscountPercent.Equal(decimal.NewFromInt(75)) {
		t.Fatalf("discount = %v, want 75%%", offer.DiscountPercent)
	}
}

func TestCalculateProductOfferDiscountSkipsNonDiscountedOffers(t *testing.T) {
	for _, testCase := range []struct {
		name          string
		price         decimal.Decimal
		originalPrice decimal.Decimal
	}{
		{name: "same price", price: decimal.NewFromInt(10), originalPrice: decimal.NewFromInt(10)},
		{name: "higher current price", price: decimal.NewFromInt(12), originalPrice: decimal.NewFromInt(10)},
		{name: "zero original price", price: decimal.Zero, originalPrice: decimal.Zero},
	} {
		t.Run(testCase.name, func(t *testing.T) {
			offer := model.ProductOffer{Price: testCase.price, OriginalPrice: &testCase.originalPrice}
			calculateProductOfferDiscount(&offer)
			if offer.DiscountPercent != nil {
				t.Fatalf("discount = %v, want nil", offer.DiscountPercent)
			}
		})
	}
}
