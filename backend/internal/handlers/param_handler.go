package handlers

import (
	"net/http"

	"github.com/alwismt/eneba/internal/model"
)

type ParamHandler interface {
	ServeHTTP(http.ResponseWriter, *http.Request, *model.LoggedInSession)
}
