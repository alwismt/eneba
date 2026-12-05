package app

import "github.com/alwismt/eneba/internal/repo"

type Repo struct {
	CategoryRepo      repo.CategoryRepo
	ProductRepo       repo.ProductRepo
	ProductOffersRepo repo.ProductOffersRepo
	PlatformRepo      repo.PlatformRepo
	RegionRepo        repo.RegionRepo
}

func NewRepository() *Repo {
	return &Repo{
		CategoryRepo:      repo.NewCategoryRepo(appEnv.dbConn),
		ProductRepo:       repo.NewProductRepo(appEnv.dbConn),
		ProductOffersRepo: repo.NewProductOffersRepo(appEnv.dbConn),
		PlatformRepo:      repo.NewPlatformRepo(appEnv.dbConn),
		RegionRepo:        repo.NewRegionRepo(appEnv.dbConn),
	}
}
