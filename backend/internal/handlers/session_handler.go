package handlers

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"errors"
	"net/http"

	handlersHelper "github.com/alwismt/eneba/internal/handlers/helper"
	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

type sessionHandler struct {
	handler  ParamHandler
	authRepo repo.AuthRepo
	userRepo repo.UserRepo
}

type funcHandler struct {
	fn func(http.ResponseWriter, *http.Request, *model.LoggedInSession)
}

func (h funcHandler) ServeHTTP(w http.ResponseWriter, r *http.Request, session *model.LoggedInSession) {
	h.fn(w, r, session)
}

func UserSessionHandlerFunc(fn func(http.ResponseWriter, *http.Request, *model.LoggedInSession), helper *handlersHelper.SessionHandlerHelper) http.HandlerFunc {
	return initSessionHandler(funcHandler{fn: fn}, helper).ServeHTTP
}

func UserSessionHandler(handler ParamHandler, helper *handlersHelper.SessionHandlerHelper) http.Handler {
	return initSessionHandler(handler, helper)
}

func initSessionHandler(handler ParamHandler, helper *handlersHelper.SessionHandlerHelper) *sessionHandler {
	return &sessionHandler{handler: handler, authRepo: helper.AuthRepo, userRepo: helper.UserRepo}
}

func (h *sessionHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	session, err := h.getLoggedInSession(r)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) || errors.Is(err, http.ErrNoCookie) {
			writeUnauthorized(w, r.Context())
			return
		}
		_ = logger.Error(r.Context(), err, "failed to authenticate session")
		writeInternalError(w, r.Context())
		return
	}
	if session.IsExpired() {
		writeUnauthorized(w, r.Context())
		return
	}
	h.handler.ServeHTTP(w, r, session)
}

func (h *sessionHandler) getLoggedInSession(r *http.Request) (*model.LoggedInSession, error) {
	cookie, err := r.Cookie(httpx.CookieSession)
	if err != nil {
		return nil, err
	}
	if cookie.Value == "" {
		return nil, http.ErrNoCookie
	}

	tokenHash := sha256.Sum256([]byte(cookie.Value))
	session, err := h.authRepo.GetByTokenHash(r.Context(), tokenHash[:])
	if err != nil {
		return nil, logger.Errorf(r.Context(), err, "failed to get session by token hash")
	}
	user, err := h.userRepo.GetUserById(r.Context(), session.UserID)
	if err != nil {
		return nil, err
	}
	if user.Status != "active" || user.DeletedAt != nil {
		return nil, sql.ErrNoRows
	}
	session.User = user
	return session, nil
}

func writeUnauthorized(w http.ResponseWriter, ctx context.Context) {
	if err := httpx.SendJson(w, http.StatusUnauthorized, httpx.StatusResponse{Status: "error", Message: "unauthorized"}); err != nil {
		_ = logger.Error(ctx, err, "failed to send unauthorized response")
	}
}

func writeInternalError(w http.ResponseWriter, ctx context.Context) {
	if err := httpx.SendJson(w, http.StatusInternalServerError, httpx.StatusResponse{Status: "error", Message: "internal_server_error"}); err != nil {
		_ = logger.Error(ctx, err, "failed to send internal error response")
	}
}
