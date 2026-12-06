package repo

import (
	"context"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
)

type transactionRepo struct {
	rwDb *sqlx.DB
}

//mockery:generate: true
type TransactionRepo interface {
	BeginTransaction(ctx context.Context) (*db.Transaction, error)
}

func NewTransactionRepository(db *db.DatabaseConnection) TransactionRepo {
	return &transactionRepo{
		rwDb: db.RwDb,
	}
}

func (r *transactionRepo) BeginTransaction(ctx context.Context) (*db.Transaction, error) {
	tx, err := db.BeginTransaction(ctx, r.rwDb)
	if err != nil {
		return nil, logger.Error(ctx, err, "Failed to start transaction")
	}

	return tx, nil
}
