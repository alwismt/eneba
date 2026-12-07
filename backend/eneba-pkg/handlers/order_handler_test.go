package handlers

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"uuid"

	"github.com/go-chi/chi/v5"
	"github.com/jmoiron/sqlx"
	"github.com/stretchr/testify/require"

	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/params"
	"github.com/alwismt/eneba/internal/types"
)

func TestOrderHandlerDoesNotExposeAnotherUsersOrderKeys(t *testing.T) {
	orderID := uuid.New()
	ownerID := uuid.New()
	repository := &orderAccessRepoStub{order: &model.Order{ID: orderID, UserID: ownerID}}
	handlerCalled := false
	handler := orderHandler{
		orderRepo: repository,
		handlerFunc: func(http.ResponseWriter, *http.Request, *model.LoggedInSession, *model.Order) {
			handlerCalled = true
		},
	}
	request := httptest.NewRequest(http.MethodGet, "/orders/"+orderID.String()+"/keys", nil)
	routeContext := chi.NewRouteContext()
	routeContext.URLParams.Add(params.OrderId, orderID.String())
	request = request.WithContext(context.WithValue(request.Context(), chi.RouteCtxKey, routeContext))
	response := httptest.NewRecorder()

	handler.ServeHTTP(response, request, &model.LoggedInSession{UserID: uuid.New()})

	require.Equal(t, http.StatusNotFound, response.Code)
	require.False(t, handlerCalled)
}

type orderAccessRepoStub struct {
	order *model.Order
}

func (r *orderAccessRepoStub) CreateOrderWithTx(context.Context, *sqlx.Tx, *model.Order) error {
	return errors.New("not implemented")
}

func (r *orderAccessRepoStub) GetOrderByID(_ context.Context, userID, orderID uuid.UUID) (*model.Order, error) {
	if r.order.ID != orderID || r.order.UserID != userID {
		return nil, sql.ErrNoRows
	}
	return r.order, nil
}

func (r *orderAccessRepoStub) GetOrderForUpdateWithTx(context.Context, *sqlx.Tx, uuid.UUID) (*model.Order, error) {
	return nil, errors.New("not implemented")
}

func (r *orderAccessRepoStub) UpdateOrderStatusWithTx(context.Context, *sqlx.Tx, uuid.UUID,
	types.PaymentStatus, types.OrderStatus) error {
	return errors.New("not implemented")
}
