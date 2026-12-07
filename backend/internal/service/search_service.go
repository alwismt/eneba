package service

import (
	"context"
	"strings"
	"unicode"

	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

type SearchService interface {
	RecordSearch(ctx context.Context, query string) error
	GetTrendingSearches(ctx context.Context) ([]model.TrendingSearch, error)
}

type searchService struct {
	searchRepo repo.SearchRepo
}

func NewSearchService(searchRepo repo.SearchRepo) SearchService {
	return &searchService{searchRepo: searchRepo}
}

func (s *searchService) RecordSearch(ctx context.Context, query string) error {
	query = strings.TrimSpace(query)
	normalized := strings.Join(strings.Fields(strings.ToLower(query)), " ")
	if !isValidSearchQuery(normalized) {
		return nil
	}
	query = truncateRunes(query, 255)
	normalized = truncateRunes(normalized, 255)
	if err := s.searchRepo.RecordSearch(ctx, query, normalized); err != nil {
		return logger.Errorf(ctx, err, "failed to record product search activity")
	}
	return nil
}

func (s *searchService) GetTrendingSearches(ctx context.Context) ([]model.TrendingSearch, error) {
	searches, err := s.searchRepo.GetTrendingSearches(ctx)
	if err != nil {
		return nil, logger.Error(ctx, err, "failed to get trending product searches")
	}
	if searches == nil {
		return []model.TrendingSearch{}, nil
	}
	return searches, nil
}

func isValidSearchQuery(query string) bool {
	for _, char := range query {
		if unicode.IsLetter(char) || unicode.IsNumber(char) {
			return true
		}
	}
	return false
}

func truncateRunes(value string, limit int) string {
	runes := []rune(value)
	if len(runes) > limit {
		return string(runes[:limit])
	}
	return value
}
