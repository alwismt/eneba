package handlers

import (
	"net/http"

	"github.com/alwismt/eneba/eneba-pkg/app"
	internalhandlers "github.com/alwismt/eneba/internal/handlers"
	handlersHelper "github.com/alwismt/eneba/internal/handlers/helper"
	"github.com/alwismt/eneba/internal/model"
)

// UserSessionHandler wraps a handler with the configured Eneba session authentication.
func UserSessionHandler(handler internalhandlers.ParamHandler) http.Handler {
	repositories := app.Repository()
	sessionHelper := handlersHelper.NewSessionHandlerHelper(repositories.AuthRepo, repositories.UserRepo)
	return internalhandlers.UserSessionHandler(handler, sessionHelper)
}

// UserSessionHandlerFunc wraps a function with the configured Eneba session authentication.
func UserSessionHandlerFunc(fn func(http.ResponseWriter, *http.Request, *model.LoggedInSession)) http.HandlerFunc {
	repositories := app.Repository()
	sessionHelper := handlersHelper.NewSessionHandlerHelper(repositories.AuthRepo, repositories.UserRepo)
	return internalhandlers.UserSessionHandlerFunc(fn, sessionHelper)
}
