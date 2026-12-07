package repo

import (
	"context"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

type SearchRepo interface {
	RecordSearch(ctx context.Context, query, normalizedQuery string) error
	GetTrendingSearches(ctx context.Context) ([]model.TrendingSearch, error)
}

type searchRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewSearchRepo(db *db.DatabaseConnection) SearchRepo {
	return &searchRepo{rwDb: db.RwDb, roDb: db.RoDb}
}

func (r *searchRepo) RecordSearch(ctx context.Context, query, normalizedQuery string) error {
	const q = `INSERT INTO product_search_logs (search_query, normalized_query) VALUES ($1, $2)`
	if _, err := r.rwDb.ExecContext(ctx, q, query, normalizedQuery); err != nil {
		return logger.Errorf(ctx, err, "failed to record product search")
	}
	return nil
}

func (r *searchRepo) GetTrendingSearches(ctx context.Context) ([]model.TrendingSearch, error) {
	searches := make([]model.TrendingSearch, 0, 10)
	const q = `SELECT normalized_query AS query, COUNT(*) AS count
		FROM product_search_logs
		WHERE created_at >= NOW() - INTERVAL '7 days'
		  AND BTRIM(normalized_query) <> ''
		  AND normalized_query ~ '[[:alnum:]]'
		GROUP BY normalized_query
		ORDER BY count DESC, normalized_query ASC
		LIMIT 10`
	if err := r.roDb.SelectContext(ctx, &searches, q); err != nil {
		return nil, logger.Errorf(ctx, err, "failed to get trending product searches")
	}
	return searches, nil
}
