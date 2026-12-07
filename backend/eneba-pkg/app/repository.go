package app

import "github.com/alwismt/eneba/internal/repo"

type Repo struct {
	CategoryRepo         repo.CategoryRepo
	ProductRepo          repo.ProductRepo
	SearchRepo           repo.SearchRepo
	ProductOffersRepo    repo.ProductOffersRepo
	PlatformRepo         repo.PlatformRepo
	RegionRepo           repo.RegionRepo
	AuthRepo             repo.AuthRepo
	UserRepo             repo.UserRepo
	TransactionRepo      repo.TransactionRepo
	CartRepo             repo.CartRepo
	CartItemsRepo        repo.CartItemsRepo
	OrdersRepo           repo.OrdersRepo
	OrderItemsRepo       repo.OrderItemsRepo
	ProductOfferKeysRepo repo.ProductOfferKeysRepo
	PaymentRepo          repo.PaymentRepo
}

func NewRepository() *Repo {
	return &Repo{
		CategoryRepo:         repo.NewCategoryRepo(appEnv.dbConn),
		ProductRepo:          repo.NewProductRepo(appEnv.dbConn),
		SearchRepo:           repo.NewSearchRepo(appEnv.dbConn),
		ProductOffersRepo:    repo.NewProductOffersRepo(appEnv.dbConn),
		PlatformRepo:         repo.NewPlatformRepo(appEnv.dbConn),
		RegionRepo:           repo.NewRegionRepo(appEnv.dbConn),
		AuthRepo:             repo.NewAuthRepo(appEnv.dbConn),
		UserRepo:             repo.NewUserRepo(appEnv.dbConn),
		TransactionRepo:      repo.NewTransactionRepository(appEnv.dbConn),
		CartRepo:             repo.NewCartRepo(appEnv.dbConn),
		CartItemsRepo:        repo.NewCartItemsRepo(appEnv.dbConn),
		OrdersRepo:           repo.NewOrdersRepo(appEnv.dbConn),
		OrderItemsRepo:       repo.NewOrderItemsRepo(appEnv.dbConn),
		ProductOfferKeysRepo: repo.NewProductOfferKeysRepo(appEnv.dbConn),
		PaymentRepo:          repo.NewPaymentRepo(appEnv.dbConn),
	}
}
