package auth

import (
	"errors"
	"net/http"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/service"
)

func (c *controller) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var payload request.ForgotPasswordRequest
	if !decodeRequest(w, r, &payload) {
		writeAuthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := c.authService.ForgotPassword(r.Context(), payload.Email); err != nil {
		_ = logger.Error(r.Context(), err, "password reset request processing failed")
		writeAuthError(w, http.StatusInternalServerError, "internal_server_error")
		return
	}
	httpx.SendStatus(w, http.StatusOK, "if_account_exists_reset_email_sent")
}

func (c *controller) ValidateResetPassword(w http.ResponseWriter, r *http.Request) {
	token := r.URL.Query().Get("token")
	if err := c.authService.ValidatePasswordReset(r.Context(), token); err != nil {
		if errors.Is(err, service.ErrInvalidResetToken) {
			writeAuthError(w, http.StatusBadRequest, "invalid_or_expired_token")
			return
		}
		_ = logger.Error(r.Context(), err, "failed to validate password reset token")
		writeAuthError(w, http.StatusInternalServerError, "internal_server_error")
		return
	}
	httpx.SendStatus(w, http.StatusOK, "valid_token")
}

func (c *controller) ResetPassword(w http.ResponseWriter, r *http.Request) {
	var payload request.ResetPasswordRequest
	if !decodeRequest(w, r, &payload) {
		writeAuthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := c.authService.ResetPassword(r.Context(), payload.Token, payload.Password); err != nil {
		writeServiceError(w, r, err)
		return
	}
	c.clearSessionCookie(w)
	httpx.SendStatus(w, http.StatusOK, "password_reset")
}
