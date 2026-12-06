package repo_test

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"errors"
	"fmt"
	"testing"
	"time"
	"uuid"

	"github.com/stretchr/testify/require"

	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

func createAuthTestUser(t *testing.T) uuid.UUID {
	t.Helper()
	var id uuid.UUID
	email := fmt.Sprintf("auth-test-%d@example.test", time.Now().UnixNano())
	err := dbConn.QueryRowxContext(ctx, `INSERT INTO users (first_name, last_name, email, password_hash)
		VALUES ('Auth', 'Test', $1, 'test-hash') RETURNING id`, email).Scan(&id)
	require.NoError(t, err)
	t.Cleanup(func() {
		_, cleanupErr := dbConn.ExecContext(context.Background(), `DELETE FROM users WHERE id = $1`, id)
		require.NoError(t, cleanupErr)
	})
	return id
}

func TestRegistrationSessionUsesTransactionAndStoresOnlyTokenHash(t *testing.T) {
	authRepo := repo.NewAuthRepo(ts.DB)
	userRepo := repo.NewUserRepo(ts.DB)
	token := []byte("raw-session-token-for-test")
	tokenHash := sha256.Sum256(token)
	user := model.User{FirstName: "Test", LastName: "User", Email: fmt.Sprintf("register-%d@example.test", time.Now().UnixNano()), PasswordHash: "bcrypt-hash"}
	tx, err := transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	require.NoError(t, userRepo.AddUserWithTx(ctx, tx.Transaction, &user))
	require.NoError(t, authRepo.CreateSessionWithTx(ctx, tx.Transaction, user.ID, tokenHash[:], time.Now().Add(time.Hour), "test-agent", "127.0.0.1"))
	tx.CanCommit = true
	tx.End()
	require.NoError(t, err)
	t.Cleanup(func() {
		_, cleanupErr := dbConn.ExecContext(context.Background(), `DELETE FROM users WHERE email = $1`, user.Email)
		require.NoError(t, cleanupErr)
	})

	var storedHash []byte
	err = dbConn.GetContext(ctx, &storedHash, `SELECT token_hash FROM user_sessions WHERE user_id =
		(SELECT id FROM users WHERE email = $1)`, user.Email)
	require.NoError(t, err)
	require.Equal(t, tokenHash[:], storedHash)
	require.NotEqual(t, token, storedHash)
}

func TestAuthRepo_AuthenticateAndRevokeSession(t *testing.T) {
	authRepo := repo.NewAuthRepo(ts.DB)
	userRepo := repo.NewUserRepo(ts.DB)
	userID := createAuthTestUser(t)
	tokenHash := sha256.Sum256([]byte("session-auth-test"))
	tx, err := transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	err = authRepo.CreateSessionWithTx(ctx, tx.Transaction, userID, tokenHash[:], time.Now().Add(time.Hour), "agent", "127.0.0.1")
	tx.CanCommit = err == nil
	tx.End()
	require.NoError(t, err)

	session, err := authRepo.GetByTokenHash(ctx, tokenHash[:])
	require.NoError(t, err)
	user, err := userRepo.GetUserById(ctx, session.UserID)
	require.NoError(t, err)
	require.Equal(t, userID, user.ID)
	require.Equal(t, userID, session.UserID)
	require.NoError(t, authRepo.RevokeSession(ctx, session.ID))
	_, err = authRepo.GetByTokenHash(ctx, tokenHash[:])
	require.ErrorIs(t, err, sql.ErrNoRows)
}

func TestAuthRepo_ResetTokenIsSingleUseAndRevokesSessions(t *testing.T) {
	authRepo := repo.NewAuthRepo(ts.DB)
	userRepo := repo.NewUserRepo(ts.DB)
	userID := createAuthTestUser(t)
	tokenHash := sha256.Sum256([]byte("password-reset-test"))
	tx, err := transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	require.NoError(t, authRepo.CreatePasswordResetTokenWithTx(ctx, tx.Transaction, userID, tokenHash[:], time.Now().Add(time.Hour)))
	tx.CanCommit = true
	tx.End()
	require.NoError(t, authRepo.ValidatePasswordResetToken(ctx, tokenHash[:]))

	sessionHash := sha256.Sum256([]byte("session-before-reset"))
	tx, err = transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	require.NoError(t, authRepo.CreateSessionWithTx(ctx, tx.Transaction, userID, sessionHash[:], time.Now().Add(time.Hour), "", ""))
	tx.CanCommit = true
	tx.End()
	tx, err = transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	resetUserID, err := authRepo.GetPasswordResetUserIDWithTx(ctx, tx.Transaction, tokenHash[:])
	require.NoError(t, err)
	require.NoError(t, userRepo.UpdatePasswordHashWithTx(ctx, tx.Transaction, resetUserID, "new-bcrypt-hash"))
	require.NoError(t, authRepo.CompletePasswordResetWithTx(ctx, tx.Transaction, resetUserID, tokenHash[:]))
	tx.CanCommit = true
	tx.End()
	require.ErrorIs(t, authRepo.ValidatePasswordResetToken(ctx, tokenHash[:]), repo.ErrInvalidResetToken)
	_, err = authRepo.GetByTokenHash(ctx, sessionHash[:])
	require.ErrorIs(t, err, sql.ErrNoRows)
	tx, err = transactionRepo.BeginTransaction(ctx)
	require.NoError(t, err)
	_, err = authRepo.GetPasswordResetUserIDWithTx(ctx, tx.Transaction, tokenHash[:])
	require.ErrorIs(t, err, repo.ErrInvalidResetToken)
	tx.End()
}

func TestAuthRepo_UnknownResetTokenIsRejected(t *testing.T) {
	authRepo := repo.NewAuthRepo(ts.DB)
	tokenHash := sha256.Sum256([]byte("unknown-reset-token"))
	err := authRepo.ValidatePasswordResetToken(ctx, tokenHash[:])
	require.True(t, errors.Is(err, repo.ErrInvalidResetToken))
}
