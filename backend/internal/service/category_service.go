package service

import (
	"context"
	"uuid"

	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

type categoryService struct {
	categoryRepo repo.CategoryRepo
}

//mockery:generate: true
type CategoryService interface {
	GetCategories(ctx context.Context) (model.Categories, error)
	GetCategoryById(ctx context.Context, id uuid.UUID) (*model.Category, error)
	GetCategoryBySlug(ctx context.Context, slug string) (*model.Category, error)
}

func NewCategoryService(categoryRepo repo.CategoryRepo) CategoryService {
	return &categoryService{
		categoryRepo: categoryRepo,
	}
}

func (s *categoryService) GetCategories(ctx context.Context) (model.Categories, error) {
	categories, err := s.categoryRepo.GetCategories(ctx)
	if err != nil {
		return categories, logger.Error(ctx, err, "failed to get categories")
	}

	return s.buildCategoryTree(categories), nil
}

func (s *categoryService) buildCategoryTree(categories model.Categories) model.Categories {
	categoryMap := make(map[uuid.UUID]*model.Category, len(categories))
	roots := make(model.Categories, 0)

	for _, category := range categories {
		categoryMap[category.ID] = category
	}

	for _, category := range categories {
		if category.ParentID == nil {
			roots = append(roots, category)
			continue
		}

		if parent, ok := categoryMap[*category.ParentID]; ok {
			parent.Children = append(parent.Children, category)
		}
	}

	return roots
}

func (s *categoryService) GetCategoryById(ctx context.Context, id uuid.UUID) (*model.Category, error) {
	return s.categoryRepo.GetCategoryById(ctx, id)
}

func (s *categoryService) GetCategoryBySlug(ctx context.Context, slug string) (*model.Category, error) {
	return s.categoryRepo.GetCategoryBySlug(ctx, slug)
}
