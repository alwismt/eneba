package auth

import (
	"errors"
	"net/http"
	"time"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/service"
)

func (c *controller) Register(w http.ResponseWriter, r *http.Request) {
	var payload request.UserRegisterRequest
	if !decodeRequest(w, r, &payload) {
		writeAuthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	result, err := c.authService.Register(r.Context(), payload.FirstName, payload.LastName, payload.Email,
		payload.Password, payload.ConfirmPassword, requestMetadata(r))
	if err != nil {
		writeServiceError(w, r, err)
		return
	}
	c.setSessionCookie(w, result)
	httpx.SendStatus(w, http.StatusCreated, "registered")
}

func (c *controller) Login(w http.ResponseWriter, r *http.Request) {
	var payload request.LoginRequest
	if !decodeRequest(w, r, &payload) {
		writeAuthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	result, err := c.authService.Login(r.Context(), payload.Email, payload.Password, requestMetadata(r))
	if err != nil {
		writeServiceError(w, r, err)
		return
	}
	c.setSessionCookie(w, result)
	httpx.SendStatus(w, http.StatusOK, "logged_in")
}

func (c *controller) Logout(w http.ResponseWriter, r *http.Request, session *model.LoggedInSession) {
	if err := c.authService.Logout(r.Context(), session.ID); err != nil {
		_ = logger.Error(r.Context(), err, "failed to log out current session")
		writeAuthError(w, http.StatusInternalServerError, "internal_server_error")
		return
	}
	c.clearSessionCookie(w)
	httpx.SendStatus(w, http.StatusOK, "logged_out")
}

func (c *controller) setSessionCookie(w http.ResponseWriter, result *service.SessionResult) {
	w.Header().Add("Set-Cookie", (&http.Cookie{
		Name: httpx.CookieSession, Value: result.Token, Path: "/", Domain: c.cookieConfig.CookieDomain,
		Expires: result.ExpiresAt, MaxAge: int(time.Until(result.ExpiresAt).Seconds()), HttpOnly: true,
		Secure: c.cookieConfig.CookieSecure, SameSite: sameSite(c.cookieConfig.CookieSameSite),
	}).String())
}

func (c *controller) clearSessionCookie(w http.ResponseWriter) {
	w.Header().Add("Set-Cookie", (&http.Cookie{
		Name: httpx.CookieSession, Value: "", Path: "/", Domain: c.cookieConfig.CookieDomain,
		Expires: time.Unix(1, 0), MaxAge: -1, HttpOnly: true,
		Secure: c.cookieConfig.CookieSecure, SameSite: sameSite(c.cookieConfig.CookieSameSite),
	}).String())
}

func writeServiceError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, service.ErrInvalidRequest):
		writeAuthError(w, http.StatusBadRequest, "invalid_request")
	case errors.Is(err, service.ErrEmailAlreadyExists):
		writeAuthError(w, http.StatusConflict, "email_already_exists")
	case errors.Is(err, service.ErrInvalidCredentials):
		writeAuthError(w, http.StatusUnauthorized, "invalid_credentials")
	case errors.Is(err, service.ErrInvalidResetToken):
		writeAuthError(w, http.StatusBadRequest, "invalid_or_expired_token")
	default:
		_ = logger.Error(r.Context(), err, "authentication request failed")
		writeAuthError(w, http.StatusInternalServerError, "internal_server_error")
	}
}
