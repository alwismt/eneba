package request

import (
	"testing"

	"github.com/alwismt/eneba/internal/types"
)

func TestBestDealsSortAlwaysUsesDescendingOrder(t *testing.T) {
	sort := SortRequest{By: types.SortTypeBestDeals, Order: types.SortOrderAsc}
	if err := sort.Normalize(); err != nil {
		t.Fatalf("Normalize returned an error: %v", err)
	}
	if sort.Order != types.SortOrderDesc {
		t.Fatalf("sort order = %q, want %q", sort.Order, types.SortOrderDesc)
	}
}
