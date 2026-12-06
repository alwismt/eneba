//go:build test

package repo_test

import (
	"fmt"
	"testing"

	"github.com/stretchr/testify/require"
	"uuid"

	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

func TestProductRepo_ProductRelationshipsOffersAndAvailableQuantity(t *testing.T) {
	t.Helper()
	tx, err := ts.DB.RwDb.Beginx()
	require.NoError(t, err)
	defer func() { _ = tx.Rollback() }()

	suffix := uuid.New().String()
	var user1, user2, vendor1, vendor2, categoryID uuid.UUID
	var productID, noOfferProductID, platform1, platform2, region1, region2 uuid.UUID
	_, err = tx.Exec(`INSERT INTO users (first_name, last_name, email, password_hash) VALUES ('Test', 'Product', $1, 'test'), ('Test', 'Vendor', $2, 'test')`, suffix+"-1@example.test", suffix+"-2@example.test")
	require.NoError(t, err)
	err = tx.Get(&user1, `SELECT id FROM users WHERE email = $1`, suffix+"-1@example.test")
	require.NoError(t, err)
	err = tx.Get(&user2, `SELECT id FROM users WHERE email = $1`, suffix+"-2@example.test")
	require.NoError(t, err)
	err = tx.Get(&vendor1, `INSERT INTO vendor_profile (user_id, vendor_name, slug, country_code, status, verification_status) VALUES ($1, 'Vendor One', $2, 'LT', 'active', 'verified') RETURNING id`, user1, "vendor-one-"+suffix)
	require.NoError(t, err)
	err = tx.Get(&vendor2, `INSERT INTO vendor_profile (user_id, vendor_name, slug, country_code, status, verification_status) VALUES ($1, 'Vendor Two', $2, 'LT', 'active', 'verified') RETURNING id`, user2, "vendor-two-"+suffix)
	require.NoError(t, err)
	err = tx.Get(&categoryID, `INSERT INTO category (name, slug) VALUES ('Product test', $1) RETURNING id`, "product-test-"+suffix)
	require.NoError(t, err)
	err = tx.Get(&productID, `INSERT INTO product (name, slug, product_type, category_id, status) VALUES ('Product with offers', $1, 'game', $2, 'active') RETURNING id`, "product-offers-"+suffix, categoryID)
	require.NoError(t, err)
	err = tx.Get(&noOfferProductID, `INSERT INTO product (name, slug, product_type, category_id, status) VALUES ('Product without offers', $1, 'game', $2, 'active') RETURNING id`, "product-no-offers-"+suffix, categoryID)
	require.NoError(t, err)
	err = tx.Get(&platform1, `INSERT INTO platform (name) VALUES ($1) RETURNING id`, "Test Platform One "+suffix)
	require.NoError(t, err)
	err = tx.Get(&platform2, `INSERT INTO platform (name) VALUES ($1) RETURNING id`, "Test Platform Two "+suffix)
	require.NoError(t, err)
	err = tx.Get(&region1, `INSERT INTO region (name, code) VALUES ('Test Region One', $1) RETURNING id`, "T1-"+suffix)
	require.NoError(t, err)
	err = tx.Get(&region2, `INSERT INTO region (name, code) VALUES ('Test Region Two', $1) RETURNING id`, "T2-"+suffix)
	require.NoError(t, err)
	for _, pair := range []struct{ platform, region uuid.UUID }{{platform1, region1}, {platform2, region2}} {
		_, err = tx.Exec(`INSERT INTO product_platforms (product_id, platform_id) VALUES ($1, $2)`, productID, pair.platform)
		require.NoError(t, err)
		_, err = tx.Exec(`INSERT INTO product_region (product_id, region_id) VALUES ($1, $2)`, productID, pair.region)
		require.NoError(t, err)
	}

	var firstOfferID, secondOfferID uuid.UUID
	err = tx.Get(&firstOfferID, `INSERT INTO product_offers (product_id, vendor_id, platform_id, region_id, price, currency, status) VALUES ($1, $2, $3, $4, 10, 'EUR', 'active') RETURNING id`, productID, vendor1, platform1, region1)
	require.NoError(t, err)
	err = tx.Get(&secondOfferID, `INSERT INTO product_offers (product_id, vendor_id, platform_id, region_id, price, currency, status) VALUES ($1, $2, $3, $4, 11, 'USD', 'active') RETURNING id`, productID, vendor2, platform1, region1)
	require.NoError(t, err)
	for i := 0; i < 2; i++ {
		_, err = tx.Exec(`INSERT INTO product_offer_keys (product_offer_id, encrypted_key, key_fingerprint, status) VALUES ($1, $2, $3, 'available')`, firstOfferID, []byte("encrypted"), []byte(fmt.Sprintf("fingerprint-%s-%d", suffix, i)))
		require.NoError(t, err)
	}
	_, err = tx.Exec(`INSERT INTO product_offer_keys (product_offer_id, encrypted_key, key_fingerprint, status) VALUES ($1, $2, $3, 'sold')`, firstOfferID, []byte("encrypted-sold"), []byte("sold-"+suffix))
	require.NoError(t, err)
	require.NoError(t, tx.Commit())

	t.Cleanup(func() {
		cleanup, cleanupErr := ts.DB.RwDb.Beginx()
		require.NoError(t, cleanupErr)
		defer func() { _ = cleanup.Rollback() }()
		_, cleanupErr = cleanup.Exec(`DELETE FROM product_offer_keys WHERE product_offer_id IN ($1, $2)`, firstOfferID, secondOfferID)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM product WHERE id IN ($1, $2)`, productID, noOfferProductID)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM vendor_profile WHERE id IN ($1, $2)`, vendor1, vendor2)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM platform WHERE id IN ($1, $2)`, platform1, platform2)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM region WHERE id IN ($1, $2)`, region1, region2)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM category WHERE id = $1`, categoryID)
		require.NoError(t, cleanupErr)
		_, cleanupErr = cleanup.Exec(`DELETE FROM users WHERE id IN ($1, $2)`, user1, user2)
		require.NoError(t, cleanupErr)
		require.NoError(t, cleanup.Commit())
	})

	product, err := productRepo.GetProductBySlug(ctx, "product-offers-"+suffix)
	require.NoError(t, err)
	require.Len(t, product.Platforms, 2)
	require.Len(t, product.Regions, 2)

	offers, err := productOffersRepo.GetProductOffers(ctx, productID, "Test Platform One "+suffix, "T1-"+suffix)
	require.NoError(t, err)
	require.Len(t, offers, 2)
	require.Equal(t, uint(2), offers[0].Qnt)
	require.Equal(t, uint(0), offers[1].Qnt)
	require.NotNil(t, offers[0].Vendor)
	require.Equal(t, "EUR", offers[0].Currency)

	page, limit := uint(1), uint(20)
	products, _, err := productRepo.GetProducts(ctx, request.ProductListRequest{
		CategoryID: &categoryID,
		Pagination: request.PaginationRequest{Page: &page, Limit: &limit},
		Sort:       request.SortRequest{By: types.SortTypeCreatedAt, Order: types.SortOrderDesc},
	})
	require.NoError(t, err)
	var foundWithoutOffers bool
	for _, listed := range products {
		if listed.ID == noOfferProductID {
			foundWithoutOffers = true
			require.Nil(t, listed.ProductOffer)
		}
	}
	require.True(t, foundWithoutOffers)
	var foundWithOffer *model.Product
	for i := range products {
		if products[i].ID == productID {
			foundWithOffer = &products[i]
		}
	}
	require.NotNil(t, foundWithOffer)
	require.Equal(t, uint(2), foundWithOffer.ProductOffer.Qnt)
	require.Len(t, foundWithOffer.Platforms, 2)
	require.Len(t, foundWithOffer.Regions, 2)
}
