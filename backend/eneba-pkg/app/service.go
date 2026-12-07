package app

import (
	"context"
	"os"

	"github.com/alwismt/eneba/internal/config"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/service"
)

type SVC struct {
	CategoryService            service.CategoryService
	ProductService             service.ProductService
	SearchService              service.SearchService
	ProductOffersService       service.ProductOffersService
	CartService                service.CartService
	OrderService               service.OrderService
	PaymentService             service.PaymentService
	StripeService              service.StripeService
	AuthService                service.AuthService
	AuthConfig                 *config.AuthConfiguration
	DigitalKeyEncryptionConfig *config.DigitalKeyEncryptionConfiguration
}

func NewService() *SVC {
	svc := new(SVC)
	digitalKeyEncryptionConfig, err := config.LoadDigitalKeyEncryptionConfig()
	if err != nil {
		logger.Fatal(context.Background(), err, "Failed to load digital key encryption configuration")
		return svc
	}
	svc.DigitalKeyEncryptionConfig = digitalKeyEncryptionConfig

	svc.ProductService = service.NewProductService(appEnv.repo.ProductRepo, appEnv.repo.PlatformRepo, appEnv.repo.RegionRepo)
	svc.SearchService = service.NewSearchService(appEnv.repo.SearchRepo)
	svc.CategoryService = service.NewCategoryService(appEnv.repo.CategoryRepo)
	svc.ProductOffersService = service.NewProductOffersService(appEnv.repo.ProductOffersRepo)
	svc.CartService = service.NewCartService(appEnv.repo.CartRepo, appEnv.repo.CartItemsRepo, appEnv.repo.TransactionRepo)
	svc.OrderService = service.NewOrderService(
		appEnv.repo.OrdersRepo,
		appEnv.repo.OrderItemsRepo,
		appEnv.repo.ProductOfferKeysRepo,
		appEnv.repo.TransactionRepo,
		digitalKeyEncryptionConfig.Secret,
	)
	svc.StripeService = service.NewStripeService(
		os.Getenv("API_STRIPE_SECRET_KEY"),
		appEnv.repo.PaymentRepo,
		appEnv.repo.OrdersRepo,
		appEnv.repo.ProductOfferKeysRepo,
		appEnv.repo.TransactionRepo,
	)
	svc.PaymentService = service.NewPaymentService(
		appEnv.repo.PaymentRepo,
		appEnv.repo.OrderItemsRepo,
		appEnv.repo.ProductOfferKeysRepo,
		appEnv.repo.TransactionRepo,
		svc.StripeService,
	)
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
