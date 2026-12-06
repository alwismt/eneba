package app

import (
	"context"

	"github.com/alwismt/eneba/internal/config"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/service"
)

type SVC struct {
	CategoryService      service.CategoryService
	ProductService       service.ProductService
	ProductOffersService service.ProductOffersService
	AuthService          service.AuthService
	AuthConfig           *config.AuthConfiguration
}

func NewService() *SVC {
	svc := new(SVC)

	svc.ProductService = service.NewProductService(appEnv.repo.ProductRepo, appEnv.repo.PlatformRepo, appEnv.repo.RegionRepo)
	svc.CategoryService = service.NewCategoryService(appEnv.repo.CategoryRepo)
	svc.ProductOffersService = service.NewProductOffersService(appEnv.repo.ProductOffersRepo)
	authConfig, err := config.LoadAuthConfig()
	if err != nil {
		logger.Fatal(context.Background(), err, "Failed to load authentication configuration")
		return svc
	}
	svc.AuthConfig = authConfig
	svc.AuthService = service.NewAuthService(appEnv.repo.AuthRepo, appEnv.repo.UserRepo, appEnv.repo.TransactionRepo, service.SessionConfig{
		Duration: authConfig.SessionDuration, ResetDuration: authConfig.ResetDuration,
	}, nil)

	return svc
}
