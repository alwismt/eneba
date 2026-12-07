package repo

import (
	"strings"
	"testing"

	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/types"
)

func TestBuildProductOrderBestDealsUsesLateralOfferColumns(t *testing.T) {
	column, order, err := buildProductOrder(request.SortRequest{By: types.SortTypeBestDeals})
	if err != nil {
		t.Fatalf("buildProductOrder returned an error: %v", err)
	}
	if !strings.Contains(column, "o.original_price") || !strings.Contains(column, "o.price") {
		t.Fatalf("best-deals sort uses unexpected columns: %s", column)
	}
	if strings.Contains(column, "o.offer_") {
		t.Fatalf("best-deals sort references aliases that do not exist on the lateral offer: %s", column)
	}
	if order != "DESC NULLS LAST" {
		t.Fatalf("best-deals order = %q, want %q", order, "DESC NULLS LAST")
	}
}
