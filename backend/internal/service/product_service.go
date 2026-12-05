package service

import (
	"context"
	"uuid"

	"github.com/alwismt/eneba/internal/httpx/request"
	"github.com/alwismt/eneba/internal/httpx/response"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

type productService struct {
	productRepo  repo.ProductRepo
	platformRepo repo.PlatformRepo
	regionRepo   repo.RegionRepo
}

//mockery:generate: true
type ProductService interface {
	GetProductByCategory(ctx context.Context, category uuid.UUID, req request.PaginationRequest) (response.ProductsResponse, error)
	GetProducts(ctx context.Context, req request.ProductListRequest) (response.ProductsResponse, error)
	GetProductBySlug(ctx context.Context, slug string) (*model.Product, error)

	GetPlatforms(ctx context.Context) (model.Platforms, error)
	GetRegions(ctx context.Context) (model.Regions, error)
}

func NewProductService(productRepo repo.ProductRepo, platformRepo repo.PlatformRepo, regionRepo repo.RegionRepo) ProductService {
	return &productService{
		productRepo:  productRepo,
		platformRepo: platformRepo,
		regionRepo:   regionRepo,
	}
}

func (s *productService) GetProductByCategory(ctx context.Context, category uuid.UUID, req request.PaginationRequest) (response.ProductsResponse, error) {
	products, totalItems, err := s.productRepo.GetProductsByCategory(ctx, category, *req.Limit, req.Offset())
	if err != nil {
		return response.ProductsResponse{}, logger.Errorf(ctx, err, "error getting products by category %s", category.String())
	}

	totalPages := (totalItems + *req.Limit - 1) / (*req.Limit)

	pagination := response.Pagination{
		Page:        *req.Page,
		Limit:       *req.Limit,
		TotalItems:  totalItems,
		TotalPages:  totalPages,
		HasNext:     *req.Page < totalPages,
		HasPrevious: *req.Page > 1,
	}

	res := response.ProductsResponse{
		Products:   products,
		Pagination: pagination,
	}

	return res, nil
}

func (s *productService) GetProducts(ctx context.Context, req request.ProductListRequest) (response.ProductsResponse, error) {
	products, totalItems, err := s.productRepo.GetProducts(ctx, req)
	if err != nil {
		return response.ProductsResponse{}, logger.Error(ctx, err, "error getting products")
	}

	return s.buildProductTree(products, req, totalItems)
}

func (s *productService) buildProductTree(products model.Products, req request.ProductListRequest, productsCount uint) (response.ProductsResponse, error) {
	totalPages := (productsCount + *req.Pagination.Limit - 1) / (*req.Pagination.Limit)

	pagination := response.Pagination{
		Page:        *req.Pagination.Page,
		Limit:       *req.Pagination.Limit,
		TotalItems:  productsCount,
		TotalPages:  totalPages,
		HasNext:     *req.Pagination.Page < totalPages,
		HasPrevious: *req.Pagination.Page > 1,
	}

	filters := response.ProductFilters{
		ProductTypes: req.Filters.ProductTypes,
		Platform:     req.Filters.Platform,
		Region:       req.Filters.Region,
	}

	sort := response.SortRequest{
		By:    req.Sort.By,
		Order: req.Sort.Order,
	}

	res := response.ProductsResponse{
		Products:       products,
		Pagination:     pagination,
		ProductFilters: &filters,
		Sort:           &sort,
	}

	return res, nil
}

func (s *productService) GetProductBySlug(ctx context.Context, slug string) (*model.Product, error) {
	return s.productRepo.GetProductBySlug(ctx, slug)
}

func (s *productService) GetPlatforms(ctx context.Context) (model.Platforms, error) {
	return s.platformRepo.GetPlatforms(ctx)
}

func (s *productService) GetRegions(ctx context.Context) (model.Regions, error) {
	return s.regionRepo.GetRegions(ctx)
}
