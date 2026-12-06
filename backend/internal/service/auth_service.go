package service

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/base64"
	"errors"
	"fmt"
	"net/mail"
	"strings"
	"time"
	"unicode/utf8"
	"uuid"

	"golang.org/x/crypto/bcrypt"

	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/repo"
)

var (
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrInvalidRequest     = errors.New("invalid request")
	ErrEmailAlreadyExists = errors.New("email already exists")
	ErrInvalidResetToken  = repo.ErrInvalidResetToken
)

const (
	MinPasswordLength = 8
	MaxPasswordBytes  = 72
	TokenEntropyBytes = 32
)

type SessionConfig struct {
	Duration      time.Duration
	ResetDuration time.Duration
}

type RequestMetadata struct {
	UserAgent string
	IPAddress string
}

type SessionResult struct {
	Token     string
	ExpiresAt time.Time
}

type PasswordResetNotifier interface {
	SendPasswordReset(ctx context.Context, email, token string, expiresAt time.Time) error
}

//mockery:generate: true
type AuthService interface {
	Register(ctx context.Context, firstName, lastName, email, password, confirmation string, metadata RequestMetadata) (*SessionResult, error)
	Login(ctx context.Context, email, password string, metadata RequestMetadata) (*SessionResult, error)
	Logout(ctx context.Context, sessionID uuid.UUID) error
	ForgotPassword(ctx context.Context, email string) error
	ValidatePasswordReset(ctx context.Context, token string) error
	ResetPassword(ctx context.Context, token, password string) error
}

type authService struct {
	authRepo        repo.AuthRepo
	userRepo        repo.UserRepo
	transactionRepo repo.TransactionRepo
	config          SessionConfig
	notifier        PasswordResetNotifier
}

func NewAuthService(authRepo repo.AuthRepo, userRepo repo.UserRepo, transactionRepo repo.TransactionRepo, config SessionConfig, notifier PasswordResetNotifier) AuthService {
	return &authService{
		authRepo: authRepo, userRepo: userRepo, transactionRepo: transactionRepo,
		config: config, notifier: notifier,
	}
}

func (s *authService) Register(ctx context.Context, firstName, lastName, email, password, confirmation string, metadata RequestMetadata) (*SessionResult, error) {
	normalizedEmail, err := validateEmail(email)
	if err != nil || strings.TrimSpace(firstName) == "" || strings.TrimSpace(lastName) == "" || password != confirmation {
		return nil, ErrInvalidRequest
	}
	if err = validatePassword(password); err != nil {
		return nil, err
	}
	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to hash registration password")
	}
	result, tokenHash, err := s.newSession()
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to generate session token")
	}
	user := model.User{
		FirstName: strings.TrimSpace(firstName), LastName: strings.TrimSpace(lastName),
		Email: normalizedEmail, PasswordHash: string(passwordHash),
	}
	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return nil, err
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()
	if err = s.userRepo.AddUserWithTx(ctx, tx.Transaction, &user); err == nil {
		err = s.authRepo.CreateSessionWithTx(ctx, tx.Transaction, user.ID, tokenHash, result.ExpiresAt, metadata.UserAgent, metadata.IPAddress)
	}
	if err != nil {
		if errors.Is(err, repo.ErrDuplicateEmail) {
			return nil, ErrEmailAlreadyExists
		}
		return nil, err
	}
	tx.CanCommit = true
	tx.End()
	return result, nil
}

func (s *authService) Login(ctx context.Context, email, password string, metadata RequestMetadata) (*SessionResult, error) {
	normalizedEmail, err := validateEmail(email)
	if err != nil || password == "" || len(password) > MaxPasswordBytes {
		return nil, ErrInvalidCredentials
	}
	user, err := s.userRepo.GetUserByEmail(ctx, normalizedEmail)
	if err != nil {
		// Keep unknown users and wrong passwords indistinguishable to callers.
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrInvalidCredentials
		}
		return nil, logger.Errorf(ctx, err, "failed to find login user")
	}
	if user.Status != "active" || user.DeletedAt != nil || bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)) != nil {
		return nil, ErrInvalidCredentials
	}
	result, tokenHash, err := s.newSession()
	if err != nil {
		return nil, logger.Errorf(ctx, err, "failed to generate login session token")
	}
	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return nil, err
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()
	if err = s.userRepo.UpdateLastLoginWithTx(ctx, tx.Transaction, user.ID); err == nil {
		err = s.authRepo.CreateSessionWithTx(ctx, tx.Transaction, user.ID, tokenHash, result.ExpiresAt, metadata.UserAgent, metadata.IPAddress)
	}
	if err != nil {
		if errors.Is(err, repo.ErrUserUnavailable) {
			return nil, ErrInvalidCredentials
		}
		return nil, err
	}
	tx.CanCommit = true
	tx.End()
	return result, nil
}

func (s *authService) Logout(ctx context.Context, sessionID uuid.UUID) error {
	return s.authRepo.RevokeSession(ctx, sessionID)
}

func (s *authService) ForgotPassword(ctx context.Context, email string) error {
	normalizedEmail, err := validateEmail(email)
	if err != nil {
		return nil
	}
	user, err := s.userRepo.GetUserByEmail(ctx, normalizedEmail)
	if errors.Is(err, sql.ErrNoRows) || (err == nil && (user.Status != "active" || user.DeletedAt != nil)) {
		return nil
	}
	if err != nil {
		return logger.Errorf(ctx, err, "failed to find password reset account")
	}
	token, hash, err := newToken()
	if err != nil {
		return logger.Errorf(ctx, err, "failed to generate password reset token")
	}
	expiresAt := time.Now().Add(s.config.ResetDuration)
	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return err
	}
	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()
	err = s.userRepo.LockActiveUserWithTx(ctx, tx.Transaction, user.ID)
	if err == nil {
		err = s.authRepo.CreatePasswordResetTokenWithTx(ctx, tx.Transaction, user.ID, hash, expiresAt)
	}
	if err != nil {
		return err
	}
	tx.CanCommit = true
	tx.End()
	if s.notifier == nil {
		logger.Warn(ctx, "password reset requested but email delivery is not configured")
		return nil
	}
	if err = s.notifier.SendPasswordReset(ctx, user.Email, token, expiresAt); err != nil {
		// Keep the public response indistinguishable and avoid logging notifier errors,
		// which could contain the one-time token supplied to the notifier.
		logger.Warn(ctx, "failed to send password reset email")
	}
	return nil
}

func (s *authService) ValidatePasswordReset(ctx context.Context, token string) error {
	if token == "" {
		return repo.ErrInvalidResetToken
	}
	hash := sha256.Sum256([]byte(token))
	return s.authRepo.ValidatePasswordResetToken(ctx, hash[:])
}

func (s *authService) ResetPassword(ctx context.Context, token, password string) error {
	if token == "" {
		return ErrInvalidRequest
	}

	if err := validatePassword(password); err != nil {
		return logger.Errorf(ctx, err, "failed to validate password reset password")
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to hash password reset password")
	}

	hash := sha256.Sum256([]byte(token))
	tx, err := s.transactionRepo.BeginTransaction(ctx)
	if err != nil {
		return logger.Errorf(ctx, err, "failed to start password reset transaction")
	}

	defer func() {
		if !tx.CanCommit {
			tx.End()
		}
	}()

	userID, err := s.authRepo.GetPasswordResetUserIDWithTx(ctx, tx.Transaction, hash[:])
	if err == nil {
		err = s.userRepo.UpdatePasswordHashWithTx(ctx, tx.Transaction, userID, string(passwordHash))
	}

	if err == nil {
		err = s.authRepo.CompletePasswordResetWithTx(ctx, tx.Transaction, userID, hash[:])
	}

	if err != nil {
		return logger.Errorf(ctx, err, "failed to complete password reset")
	}

	tx.CanCommit = true
	tx.End()
	return nil
}

func (s *authService) newSession() (*SessionResult, []byte, error) {
	token, hash, err := newToken()
	if err != nil {
		return nil, nil, err
	}
	return &SessionResult{Token: token, ExpiresAt: time.Now().Add(s.config.Duration)}, hash, nil
}

func newToken() (string, []byte, error) {
	buf := make([]byte, TokenEntropyBytes)
	if _, err := rand.Read(buf); err != nil {
		return "", nil, fmt.Errorf("read secure random token: %w", err)
	}
	token := base64.RawURLEncoding.EncodeToString(buf)
	hash := sha256.Sum256([]byte(token))
	return token, hash[:], nil
}

func validateEmail(email string) (string, error) {
	normalized := strings.ToLower(strings.TrimSpace(email))
	if normalized == "" || len(normalized) > 255 {
		return "", ErrInvalidRequest
	}
	parsed, err := mail.ParseAddress(normalized)
	if err != nil || parsed.Address != normalized || !strings.Contains(normalized, "@") {
		return "", ErrInvalidRequest
	}
	return normalized, nil
}

func validatePassword(password string) error {
	if !utf8.ValidString(password) || len([]rune(password)) < MinPasswordLength || len([]byte(password)) > MaxPasswordBytes {
		return ErrInvalidRequest
	}
	return nil
}
