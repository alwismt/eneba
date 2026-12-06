package service

import (
	"context"
	"uuid"

	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

type productOffersService struct {
	productOffersRepo repo.ProductOffersRepo
}

//mockery:generate: true
type ProductOffersService interface {
	GetProductOffers(ctx context.Context, productID uuid.UUID, platform, region string) (model.ProductOffers, error)
}

func NewProductOffersService(productOffersRepo repo.ProductOffersRepo) ProductOffersService {
	return &productOffersService{
		productOffersRepo: productOffersRepo,
	}
}

func (s *productOffersService) GetProductOffers(ctx context.Context, productID uuid.UUID, platform, region string) (model.ProductOffers, error) {
	return s.productOffersRepo.GetProductOffers(ctx, productID, platform, region)
}
