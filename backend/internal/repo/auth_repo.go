package repo

import (
	"context"
	"database/sql"
	"errors"
	"time"
	"uuid"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
)

var ErrInvalidResetToken = errors.New("invalid password reset token")

//mockery:generate: true
type AuthRepo interface {
	CreateSessionWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte, expiresAt time.Time, userAgent, ipAddress string) error
	GetByTokenHash(ctx context.Context, tokenHash []byte) (*model.LoggedInSession, error)
	RevokeSession(ctx context.Context, sessionID uuid.UUID) error
	CreatePasswordResetTokenWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte, expiresAt time.Time) error
	ValidatePasswordResetToken(ctx context.Context, tokenHash []byte) error
	GetPasswordResetUserIDWithTx(ctx context.Context, tx sqlx.QueryerContext, tokenHash []byte) (uuid.UUID, error)
	CompletePasswordResetWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte) error
}

type authRepo struct {
	rwDb *sqlx.DB
	roDb *sqlx.DB
}

func NewAuthRepo(db *db.DatabaseConnection) AuthRepo {
	return &authRepo{
		rwDb: db.RwDb,
		roDb: db.RoDb,
	}
}

func (r *authRepo) CreateSessionWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte, expiresAt time.Time, userAgent, ipAddress string) error {
	q := `INSERT INTO user_sessions (user_id, token_hash, user_agent, ip_address, expires_at)
		VALUES ($1, $2, $3, NULLIF($4, '')::inet, $5)`

	if _, err := tx.ExecContext(ctx, q, userID, tokenHash, userAgent, ipAddress, expiresAt); err != nil {
		return logger.Errorf(ctx, err, "failed to create user session")
	}
	return nil
}

func (r *authRepo) GetByTokenHash(ctx context.Context, tokenHash []byte) (*model.LoggedInSession, error) {
	session := new(model.LoggedInSession)

	q := `SELECT id AS session_id, user_id AS session_user_id, expires_at, revoked_at
		FROM user_sessions
		WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > NOW()`

	if err := r.roDb.GetContext(ctx, session, q, tokenHash); err != nil {
		return nil, err
	}
	return session, nil
}

func (r *authRepo) RevokeSession(ctx context.Context, sessionID uuid.UUID) error {
	q := `UPDATE user_sessions SET revoked_at = NOW() WHERE id = $1 AND revoked_at IS NULL`

	if _, err := r.rwDb.ExecContext(ctx, q, sessionID); err != nil {
		return logger.Errorf(ctx, err, "failed to revoke session")
	}

	return nil
}

func (r *authRepo) CreatePasswordResetTokenWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte, expiresAt time.Time) error {
	q := `UPDATE user_password_reset_tokens SET consumed_at = NOW()
		WHERE user_id = $1 AND consumed_at IS NULL`

	if _, err := tx.ExecContext(ctx, q, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to invalidate old password reset tokens")
	}

	q = `INSERT INTO user_password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`
	if _, err := tx.ExecContext(ctx, q, userID, tokenHash, expiresAt); err != nil {
		return logger.Errorf(ctx, err, "failed to create password reset token")
	}
	return nil
}

func (r *authRepo) ValidatePasswordResetToken(ctx context.Context, tokenHash []byte) error {
	var valid bool

	q := `SELECT EXISTS (SELECT 1 FROM user_password_reset_tokens t
		JOIN users u ON u.id = t.user_id WHERE t.token_hash = $1 AND t.consumed_at IS NULL
		AND t.expires_at > NOW() AND u.status = 'active' AND u.deleted_at IS NULL)`

	if err := r.rwDb.GetContext(ctx, &valid, q, tokenHash); err != nil {
		return logger.Errorf(ctx, err, "failed to validate password reset token")
	}

	if !valid {
		return ErrInvalidResetToken
	}
	return nil
}

func (r *authRepo) GetPasswordResetUserIDWithTx(ctx context.Context, tx sqlx.QueryerContext, tokenHash []byte) (uuid.UUID, error) {
	var userID uuid.UUID

	q := `SELECT t.user_id FROM user_password_reset_tokens t
		JOIN users u ON u.id = t.user_id WHERE t.token_hash = $1 AND t.consumed_at IS NULL
		AND t.expires_at > NOW() AND u.status = 'active' AND u.deleted_at IS NULL`

	if err := tx.QueryRowxContext(ctx, q, tokenHash).Scan(&userID); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return uuid.Nil(), ErrInvalidResetToken
		}
		return uuid.Nil(), logger.Errorf(ctx, err, "failed to get password reset user")
	}
	return userID, nil
}

func (r *authRepo) CompletePasswordResetWithTx(ctx context.Context, tx sqlx.ExecerContext, userID uuid.UUID, tokenHash []byte) error {
	q := `UPDATE user_password_reset_tokens SET consumed_at = NOW()
		WHERE token_hash = $1 AND user_id = $2 AND consumed_at IS NULL AND expires_at > NOW()`

	result, err := tx.ExecContext(ctx, q, tokenHash, userID)

	if err != nil {
		return logger.Errorf(ctx, err, "failed to consume password reset token")
	}

	rows, err := result.RowsAffected()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to inspect consumed reset token")
	}
	if rows == 0 {
		return ErrInvalidResetToken
	}

	q = `UPDATE user_password_reset_tokens SET consumed_at = NOW()
		WHERE user_id = $1 AND consumed_at IS NULL`

	if _, err = tx.ExecContext(ctx, q, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to invalidate other password reset tokens")
	}

	q = `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`
	if _, err := tx.ExecContext(ctx, q, userID); err != nil {
		return logger.Errorf(ctx, err, "failed to revoke user sessions")
	}
	return nil
}
