package auth

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"strings"

	"github.com/alwismt/eneba/internal/httpx"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/service"
)

func decodeRequest(w http.ResponseWriter, r *http.Request, destination any) bool {
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20)
	decoder := json.NewDecoder(r.Body)
	if err := decoder.Decode(destination); err != nil {
		return false
	}
	var trailing any
	return errors.Is(decoder.Decode(&trailing), io.EOF)
}

func requestMetadata(r *http.Request) service.RequestMetadata {
	ip := r.RemoteAddr
	if host, _, err := net.SplitHostPort(r.RemoteAddr); err == nil {
		ip = host
	}
	if net.ParseIP(ip) == nil {
		ip = ""
	}
	return service.RequestMetadata{IPAddress: ip, UserAgent: r.UserAgent()}
}

func writeAuthError(w http.ResponseWriter, status int, message string) {
	if err := httpx.SendJson(w, status, httpx.StatusResponse{Status: "error", Message: message}); err != nil {
		_ = logger.Error(context.Background(), err, "failed to send authentication response")
	}
}

func sameSite(value string) http.SameSite {
	switch strings.ToLower(strings.TrimSpace(value)) {
	case "strict":
		return http.SameSiteStrictMode
	case "none":
		return http.SameSiteNoneMode
	default:
		return http.SameSiteLaxMode
	}
}
