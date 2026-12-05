package middleware

import (
	"net/http"
	"os"
	"strings"
	"sync"

	"github.com/alwismt/eneba/internal/program"
)

var (
	defaultAllowedOrigins = []string{
		"https://eneba.alwiz.tech",
		"https://enebadev.alwiz.tech",
		"http://localhost:3000",
	}

	allowedOriginsOnce sync.Once
	allowedOrigins     map[string]struct{}
)

func loadAllowedOrigins() map[string]struct{} {
	allowedOriginsOnce.Do(func() {
		origins := defaultAllowedOrigins

		if envOrigins := corsAllowedOriginsFromEnv(); envOrigins != "" {
			parts := strings.Split(envOrigins, ",")
			parsed := make([]string, 0, len(parts))
			for _, part := range parts {
				origin := strings.TrimSpace(part)
				if origin != "" {
					parsed = append(parsed, origin)
				}
			}
			if len(parsed) > 0 {
				origins = parsed
			}
		}

		allowedOrigins = make(map[string]struct{}, len(origins))
		for _, origin := range origins {
			allowedOrigins[origin] = struct{}{}
		}
	})
	return allowedOrigins
}

func corsAllowedOriginsFromEnv() string {
	prefix := program.AppPrefix
	if prefix == "" {
		prefix = "API"
	}
	if v := os.Getenv(prefix + "_CORS_ALLOWED_ORIGINS"); v != "" {
		return v
	}
	// Fall back to API_ prefix for merchant/payment when only that is set.
	if prefix != "API" {
		return os.Getenv("API_CORS_ALLOWED_ORIGINS")
	}
	return ""
}

func CORSMiddleware() func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")

			if origin != "" {
				if !isAllowedOrigin(origin) {
					http.Error(w, "CORS: Origin not allowed", http.StatusForbidden)
					return
				}
				setCORSHeaders(w, origin)
			}

			if r.Method == http.MethodOptions {
				w.WriteHeader(http.StatusNoContent)
				return
			}

			next.ServeHTTP(w, r)
		})
	}
}

func setCORSHeaders(w http.ResponseWriter, origin string) {
	w.Header().Set("Access-Control-Allow-Origin", origin)
	w.Header().Set("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, X-API-Token, X-Requested-With")
	w.Header().Set("Access-Control-Allow-Methods", "GET, QUERY, POST, PUT, PATCH, DELETE, OPTIONS")
	w.Header().Set("Access-Control-Allow-Credentials", "true")
	w.Header().Set("Access-Control-Max-Age", "3600")
	w.Header().Set("Vary", "Origin")
}

func isAllowedOrigin(origin string) bool {
	_, ok := loadAllowedOrigins()[origin]
	return ok
}

// resetAllowedOriginsForTest clears the cached allowlist so tests can change env.
func resetAllowedOriginsForTest() {
	allowedOriginsOnce = sync.Once{}
	allowedOrigins = nil
}
