package app

import "github.com/alwismt/eneba/internal/repo"

type Repo struct {
	CategoryRepo      repo.CategoryRepo
	ProductRepo       repo.ProductRepo
	ProductOffersRepo repo.ProductOffersRepo
}

func NewRepository() *Repo {
	return &Repo{
		CategoryRepo:      repo.NewCategoryRepo(appEnv.dbConn),
		ProductRepo:       repo.NewProductRepo(appEnv.dbConn),
		ProductOffersRepo: repo.NewProductOffersRepo(appEnv.dbConn),
	}
}
