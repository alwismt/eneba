package service

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"encoding/json"
	"testing"
	"time"
	"uuid"

	"github.com/jmoiron/sqlx"
	"github.com/stretchr/testify/require"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

func TestOrderServiceGetOrderKeysRejectsAnotherUsersOrder(t *testing.T) {
	repository := newOrderKeysRepoStub()
	service := &orderService{productKeysRepo: repository}
	order := &model.Order{
		ID:     uuid.New(),
		UserID: uuid.New(),
	}

	_, err := service.GetOrderKeys(context.Background(), order, uuid.New())

	require.ErrorIs(t, err, httpx.ErrBadRequest)
	require.False(t, repository.getOrderKeysCalled)
}

func TestOrderServiceGetOrderKeysRequiresPaidOrder(t *testing.T) {
	repository := newOrderKeysRepoStub()
	service := &orderService{productKeysRepo: repository}
	userID := uuid.New()
	order := &model.Order{
		ID:            uuid.New(),
		UserID:        userID,
		PaymentStatus: types.PaymentStatusPending,
	}

	_, err := service.GetOrderKeys(context.Background(), order, userID)

	require.ErrorIs(t, err, ErrOrderNotPaid)
	require.False(t, repository.getOrderKeysCalled)
}

func TestOrderServiceGetOrderKeysReturnsVerifiedPlaintext(t *testing.T) {
	userID := uuid.New()
	orderID := uuid.New()
	orderItemID := uuid.New()
	secret := testDigitalKeyEncryptionSecret(t)
	storedRepresentation, fingerprint, err := EncryptDigitalKey("redeemable-key", secret)
	require.NoError(t, err)
	repository := newOrderKeysRepoStub()
	repository.keys = model.ProductOfferKeys{{
		ID:             uuid.New(),
		OrderItemID:    orderItemID,
		ProductOfferID: uuid.New(),
		EncryptedKey:   storedRepresentation,
		KeyFingerprint: fingerprint,
		Status:         "sold",
		CreatedAt:      time.Now(),
	}}
	service := &orderService{productKeysRepo: repository, digitalKeyEncryptionSecret: secret}
	order := &model.Order{
		ID:            orderID,
		UserID:        userID,
		PaymentStatus: types.PaymentStatusPaid,
	}

	keys, err := service.GetOrderKeys(context.Background(), order, userID)

	require.NoError(t, err)
	require.True(t, repository.getOrderKeysCalled)
	require.Equal(t, userID, repository.requestedUserID)
	require.Equal(t, orderID, repository.requestedOrderID)
	require.Len(t, keys, 1)
	require.Equal(t, "redeemable-key", keys[0].Key)
	require.Equal(t, orderItemID, keys[0].OrderItemID)
	responseJSON, err := json.Marshal(keys)
	require.NoError(t, err)
	require.Contains(t, string(responseJSON), `"key":"redeemable-key"`)
	require.NotContains(t, string(responseJSON), "encrypted_key")
	require.NotContains(t, string(responseJSON), "key_fingerprint")
	require.NotContains(t, string(responseJSON), string(storedRepresentation))
}

func TestOrderServiceGetOrderKeysFailsWhenSecretIsMissing(t *testing.T) {
	secret := testDigitalKeyEncryptionSecret(t)
	encryptedKey, fingerprint, err := EncryptDigitalKey("redeemable-key", secret)
	require.NoError(t, err)
	repository := newOrderKeysRepoStub()
	repository.keys = model.ProductOfferKeys{{
		ID:             uuid.New(),
		OrderItemID:    uuid.New(),
		ProductOfferID: uuid.New(),
		EncryptedKey:   encryptedKey,
		KeyFingerprint: fingerprint,
		Status:         "sold",
		CreatedAt:      time.Now(),
	}}
	service := &orderService{productKeysRepo: repository}
	userID := uuid.New()
	order := &model.Order{ID: uuid.New(), UserID: userID, PaymentStatus: types.PaymentStatusPaid}

	_, err = service.GetOrderKeys(context.Background(), order, userID)

	require.ErrorIs(t, err, ErrDigitalKeyEncryptionSecretMissing)
}

func testDigitalKeyEncryptionSecret(t *testing.T) string {
	t.Helper()
	key := make([]byte, 32)
	_, err := rand.Read(key)
	require.NoError(t, err)
	return base64.StdEncoding.EncodeToString(key)
}

type orderKeysRepoStub struct {
	keys               model.ProductOfferKeys
	getOrderKeysCalled bool
	requestedUserID    uuid.UUID
	requestedOrderID   uuid.UUID
}

func newOrderKeysRepoStub() *orderKeysRepoStub {
	return &orderKeysRepoStub{keys: make(model.ProductOfferKeys, 0)}
}

func (r *orderKeysRepoStub) ReserveKeysWithTx(context.Context, *sqlx.Tx, model.OrderItems, time.Time) error {
	return nil
}

func (r *orderKeysRepoStub) MarkOrderKeysSoldWithTx(context.Context, *sqlx.Tx, uuid.UUID) error {
	return nil
}

func (r *orderKeysRepoStub) ReleaseOrderKeysWithTx(context.Context, *sqlx.Tx, uuid.UUID) error {
	return nil
}

func (r *orderKeysRepoStub) GetOrderKeys(_ context.Context, userID, orderID uuid.UUID) (model.ProductOfferKeys, error) {
	r.getOrderKeysCalled = true
	r.requestedUserID = userID
	r.requestedOrderID = orderID
	return r.keys, nil
}
