package service

import (
	"context"
	"testing"

	"github.com/alwismt/eneba/internal/model"
)

type searchRepoFake struct {
	query           string
	normalizedQuery string
	searches        []model.TrendingSearch
}

func (r *searchRepoFake) RecordSearch(_ context.Context, query, normalizedQuery string) error {
	r.query = query
	r.normalizedQuery = normalizedQuery
	return nil
}

func (r *searchRepoFake) GetTrendingSearches(context.Context) ([]model.TrendingSearch, error) {
	return r.searches, nil
}

func TestRecordSearchNormalizesAndSkipsInvalidQueries(t *testing.T) {
	repository := new(searchRepoFake)
	search := NewSearchService(repository)

	if err := search.RecordSearch(context.Background(), "  Grand   THEFT Auto  "); err != nil {
		t.Fatalf("RecordSearch returned an error: %v", err)
	}
	if repository.query != "Grand   THEFT Auto" {
		t.Fatalf("stored query = %q, want trimmed original", repository.query)
	}
	if repository.normalizedQuery != "grand theft auto" {
		t.Fatalf("normalized query = %q, want %q", repository.normalizedQuery, "grand theft auto")
	}

	repository.query = ""
	repository.normalizedQuery = ""
	if err := search.RecordSearch(context.Background(), "  !!!  "); err != nil {
		t.Fatalf("RecordSearch returned an error for an invalid query: %v", err)
	}
	if repository.query != "" || repository.normalizedQuery != "" {
		t.Fatal("invalid query was recorded")
	}
}

func TestGetTrendingSearchesReturnsEmptyArray(t *testing.T) {
	search := NewSearchService(new(searchRepoFake))

	searches, err := search.GetTrendingSearches(context.Background())
	if err != nil {
		t.Fatalf("GetTrendingSearches returned an error: %v", err)
	}
	if searches == nil || len(searches) != 0 {
		t.Fatalf("GetTrendingSearches = %#v, want an empty array", searches)
	}
}
