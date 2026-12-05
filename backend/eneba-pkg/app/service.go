package app

import "github.com/alwismt/eneba/internal/service"

type SVC struct {
	CategoryService      service.CategoryService
	ProductService       service.ProductService
	ProductOffersService service.ProductOffersService
}

func NewService() *SVC {
	svc := new(SVC)

	svc.ProductService = service.NewProductService(appEnv.repo.ProductRepo)
	svc.CategoryService = service.NewCategoryService(appEnv.repo.CategoryRepo)
	svc.ProductOffersService = service.NewProductOffersService(appEnv.repo.ProductOffersRepo)

	return svc
}
