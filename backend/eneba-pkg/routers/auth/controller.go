package auth

import (
	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/internal/config"
	"github.com/alwismt/eneba/internal/service"
)

type controller struct {
	authService  service.AuthService
	cookieConfig *config.AuthConfiguration
}

func (c *controller) init() *controller {
	c.authService = app.Service().AuthService
	c.cookieConfig = app.Service().AuthConfig
	return c
}
