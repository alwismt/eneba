package user

import (
	"net/http"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

func (c *controller) GetUser(w http.ResponseWriter, r *http.Request, s *model.LoggedInSession) {
	ctx := r.Context()

	if err := httpx.SendJson(w, http.StatusOK, s.User); err != nil {
		_ = logger.Error(ctx, err, "failed to send product")
		httpx.SendError(w, httpx.ErrBadRequest)
	}
	return
}
