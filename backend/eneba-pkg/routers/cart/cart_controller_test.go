//go:build test

package cart_test

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"
	"uuid"

	"github.com/stretchr/testify/require"

	"github.com/alwismt/eneba/internal/httpx"
)

func TestController_AddToCart(t *testing.T) {
	userID, offerID, sessionToken := createAddToCartFixtures(t)
	postAddToCart := func(body string) *http.Response {
		t.Helper()
		req, err := http.NewRequest(http.MethodPost, ts.S.URL+"/api/v1/cart/item", strings.NewReader(body))
		require.NoError(t, err)
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", "http://localhost:4000")
		req.AddCookie(&http.Cookie{Name: httpx.CookieSession, Value: sessionToken})

		resp, err := http.DefaultClient.Do(req)
		require.NoError(t, err)
		return resp
	}

	t.Run("AddsNewItem", func(t *testing.T) {
		resp := postAddToCart(fmt.Sprintf(`{"offer_id":%q,"quantity":2}`, offerID.String()))
		require.Equal(t, http.StatusCreated, resp.StatusCode)
		_ = resp.Body.Close()

		var quantity int
		err := ts.DB.RwDb.Get(&quantity, `SELECT ci.quantity
			FROM cart_items ci JOIN carts c ON c.id = ci.cart_id
			WHERE c.user_id = $1 AND ci.offer_id = $2`, userID, offerID)
		require.NoError(t, err)
		require.Equal(t, 2, quantity)
	})

	t.Run("IncrementsExistingItem", func(t *testing.T) {
		resp := postAddToCart(fmt.Sprintf(`{"offer_id":%q,"quantity":3}`, offerID.String()))
		require.Equal(t, http.StatusCreated, resp.StatusCode)
		_ = resp.Body.Close()

		var quantity int
		err := ts.DB.RwDb.Get(&quantity, `SELECT ci.quantity
			FROM cart_items ci JOIN carts c ON c.id = ci.cart_id
			WHERE c.user_id = $1 AND ci.offer_id = $2`, userID, offerID)
		require.NoError(t, err)
		require.Equal(t, 5, quantity)
	})

	t.Run("RejectsInvalidQuantity", func(t *testing.T) {
		resp := postAddToCart(fmt.Sprintf(`{"offer_id":%q,"quantity":0}`, offerID.String()))
		require.Equal(t, http.StatusBadRequest, resp.StatusCode)
		_ = resp.Body.Close()
	})

	t.Run("RejectsInactiveOffer", func(t *testing.T) {
		_, err := ts.DB.RwDb.Exec(`UPDATE product_offers SET status = 'inactive' WHERE id = $1`, offerID)
		require.NoError(t, err)

		resp := postAddToCart(fmt.Sprintf(`{"offer_id":%q,"quantity":1}`, offerID.String()))
		require.Equal(t, http.StatusBadRequest, resp.StatusCode)
		_ = resp.Body.Close()
	})

	t.Run("RequiresSession", func(t *testing.T) {
		req, err := http.NewRequest(http.MethodPost, ts.S.URL+"/api/v1/cart/item", strings.NewReader(fmt.Sprintf(`{"offer_id":%q,"quantity":1}`, offerID.String())))
		require.NoError(t, err)
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", "http://localhost:4000")
		resp, err := http.DefaultClient.Do(req)
		require.NoError(t, err)
		require.Equal(t, http.StatusUnauthorized, resp.StatusCode)
		_ = resp.Body.Close()
	})
}

func createAddToCartFixtures(t *testing.T) (uuid.UUID, uuid.UUID, string) {
	t.Helper()

	var userID, vendorID, categoryID, productID, platformID, regionID, offerID uuid.UUID
	email := fmt.Sprintf("cart-test-%d@example.com", time.Now().UnixNano())
	tokenBytes := make([]byte, 32)
	_, err := rand.Read(tokenBytes)
	require.NoError(t, err)
	sessionToken := base64.RawURLEncoding.EncodeToString(tokenBytes)
	tokenHash := sha256.Sum256([]byte(sessionToken))

	tx, err := ts.DB.RwDb.Beginx()
	require.NoError(t, err)
	defer func() { _ = tx.Rollback() }()

	err = tx.QueryRow(`INSERT INTO users (first_name, last_name, email, password_hash)
		VALUES ('Cart', 'Test', $1, 'test-only') RETURNING id`, email).Scan(&userID)
	require.NoError(t, err)
	_, err = tx.Exec(`INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`, userID, tokenHash[:], time.Now().Add(time.Hour))
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO vendor_profile (user_id, vendor_name, slug, country_code, status, verification_status)
		VALUES ($1, 'Cart Test Vendor', $2, 'LT', 'active', 'verified') RETURNING id`, userID, "cart-test-vendor-"+userID.String()).Scan(&vendorID)
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO category (name, slug) VALUES ('Cart Test Category', $1) RETURNING id`, "cart-test-category-"+userID.String()).Scan(&categoryID)
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO product (name, slug, product_type, category_id, status)
		VALUES ('Cart Test Product', $1, 'game', $2, 'active') RETURNING id`, "cart-test-product-"+userID.String(), categoryID).Scan(&productID)
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO platform (name) VALUES ($1) RETURNING id`, "Cart Test Platform "+userID.String()).Scan(&platformID)
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO region (name, code) VALUES ('Cart Test Region', $1) RETURNING id`, "cart-test-region-"+userID.String()).Scan(&regionID)
	require.NoError(t, err)
	_, err = tx.Exec(`INSERT INTO product_platforms (product_id, platform_id) VALUES ($1, $2)`, productID, platformID)
	require.NoError(t, err)
	_, err = tx.Exec(`INSERT INTO product_region (product_id, region_id) VALUES ($1, $2)`, productID, regionID)
	require.NoError(t, err)
	err = tx.QueryRow(`INSERT INTO product_offers (product_id, vendor_id, platform_id, region_id, price, currency, status)
		VALUES ($1, $2, $3, $4, 1.00, 'EUR', 'active') RETURNING id`, productID, vendorID, platformID, regionID).Scan(&offerID)
	require.NoError(t, err)
	require.NoError(t, tx.Commit())

	t.Cleanup(func() {
		cleanupTx, err := ts.DB.RwDb.Beginx()
		require.NoError(t, err)
		defer func() { _ = cleanupTx.Rollback() }()

		_, err = cleanupTx.Exec(`DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id = $1)`, userID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM carts WHERE user_id = $1`, userID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM vendor_profile WHERE id = $1`, vendorID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM product WHERE id = $1`, productID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM platform WHERE id = $1`, platformID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM region WHERE id = $1`, regionID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM category WHERE id = $1`, categoryID)
		require.NoError(t, err)
		_, err = cleanupTx.Exec(`DELETE FROM users WHERE id = $1`, userID)
		require.NoError(t, err)
		require.NoError(t, cleanupTx.Commit())
	})

	return userID, offerID, sessionToken
}
