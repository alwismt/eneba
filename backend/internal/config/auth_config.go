package config

import (
	"fmt"
	"strings"
	"time"

	"github.com/kelseyhightower/envconfig"
)

type AuthConfiguration struct {
	SessionDuration time.Duration `envconfig:"session_duration" default:"720h"`
	ResetDuration   time.Duration `envconfig:"reset_duration" default:"1h"`
	CookieSecure    bool          `envconfig:"cookie_secure" default:"true"`
	CookieSameSite  string        `envconfig:"cookie_same_site" default:"lax"`
	CookieDomain    string        `envconfig:"cookie_domain"`
}

func LoadAuthConfig() (*AuthConfiguration, error) {
	var wrapper struct {
		Auth AuthConfiguration `envconfig:"auth"`
	}
	if err := envconfig.Process("API", &wrapper); err != nil {
		return nil, fmt.Errorf("failed to load auth configuration: %w", err)
	}
	if wrapper.Auth.SessionDuration <= 0 || wrapper.Auth.ResetDuration <= 0 {
		return nil, fmt.Errorf("authentication durations must be positive")
	}
	wrapper.Auth.CookieSameSite = strings.ToLower(strings.TrimSpace(wrapper.Auth.CookieSameSite))
	switch wrapper.Auth.CookieSameSite {
	case "lax", "strict":
	case "none":
		if !wrapper.Auth.CookieSecure {
			return nil, fmt.Errorf("SameSite=None requires secure authentication cookies")
		}
	default:
		return nil, fmt.Errorf("unsupported authentication cookie SameSite value")
	}
	return &wrapper.Auth, nil
}
