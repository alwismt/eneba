package repo

import (
	"context"
	"database/sql"
	"errors"
	"uuid"

	"github.com/jmoiron/sqlx"
	"github.com/lib/pq"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

var (
	ErrDuplicateEmail  = errors.New("duplicate email")
	ErrUserUnavailable = errors.New("user unavailable")
)

//mockery:generate: true
type UserRepo interface {
	AddUserWithTx(ctx context.Context, tx sqlx.QueryerContext, user *model.User) error
	GetUserByEmail(ctx context.Context, email string) (*model.User, error)
	GetUserById(ctx context.Context, id uuid.UUID) (*model.User, error)
	LockActiveUserWithTx(ctx context.Context, tx sqlx.QueryerContext, userID uuid.UUID) error
	UpdateLastLoginWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID) error
	UpdatePasswordHashWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, passwordHash string) error
}

type userRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewUserRepo(dbConn *db.DatabaseConnection) UserRepo {
	return &userRepo{rwDb: dbConn.RwDb, roDb: dbConn.RoDb}
}

func (r *userRepo) AddUserWithTx(ctx context.Context, tx sqlx.QueryerContext, user *model.User) error {
	q := `INSERT INTO users (first_name, last_name, email, password_hash)
		VALUES ($1, $2, $3, $4) RETURNING id`
	if err := tx.QueryRowxContext(ctx, q, user.FirstName, user.LastName, user.Email, user.PasswordHash).Scan(&user.ID); err != nil {
		var pqErr *pq.Error
		if errors.As(err, &pqErr) && pqErr.Code == "23505" {
			return ErrDuplicateEmail
		}
		return logger.Errorf(ctx, err, "failed to create user")
	}
	return nil
}

func (r *userRepo) GetUserByEmail(ctx context.Context, email string) (*model.User, error) {
	user := new(model.User)
	q := `SELECT id, first_name, last_name, email, password_hash, status, email_verified, last_login_at,
		created_at, updated_at, deleted_at
		FROM users WHERE lower(btrim(email)) = $1 AND deleted_at IS NULL`
	if err := r.roDb.GetContext(ctx, user, q, email); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, err
		}
		return nil, logger.Errorf(ctx, err, "failed to get user by email")
	}
	return user, nil
}

func (r *userRepo) GetUserById(ctx context.Context, id uuid.UUID) (*model.User, error) {
	user := new(model.User)
	q := `SELECT id, first_name, last_name, email, password_hash, status, email_verified, last_login_at,
		created_at, updated_at, deleted_at FROM users WHERE id = $1`
	if err := r.rwDb.GetContext(ctx, user, q, id); err != nil {
		return nil, err
	}
	return user, nil
}

func (r *userRepo) LockActiveUserWithTx(ctx context.Context, tx sqlx.QueryerContext, userID uuid.UUID) error {
	var id uuid.UUID
	q := `SELECT id FROM users WHERE id = $1 AND deleted_at IS NULL AND status = 'active' FOR UPDATE`
	if err := tx.QueryRowxContext(ctx, q, userID).Scan(&id); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return ErrUserUnavailable
		}
		return logger.Errorf(ctx, err, "failed to lock active user")
	}
	return nil
}

func (r *userRepo) UpdateLastLoginWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID) error {
	q := `UPDATE users SET last_login_at = NOW()
		WHERE id = $1 AND deleted_at IS NULL AND status = 'active'`
	result, err := tx.ExecContext(ctx, q, userID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to update user last login")
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect last login update")
	}
	if rows == 0 {
		return ErrUserUnavailable
	}
	return nil
}

func (r *userRepo) UpdatePasswordHashWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, passwordHash string) error {
	q := `UPDATE users SET password_hash = $1, updated_at = NOW()
		WHERE id = $2 AND deleted_at IS NULL AND status = 'active'`
	result, err := tx.ExecContext(ctx, q, passwordHash, userID)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to update user password hash")
	}
	rows, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect password hash update")
	}
	if rows == 0 {
		return ErrUserUnavailable
	}
	return nil
}
