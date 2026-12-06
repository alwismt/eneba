package handlers_helper

import "github.com/alwismt/eneba/internal/repo"

type SessionHandlerHelper struct {
	AuthRepo repo.AuthRepo
	UserRepo repo.UserRepo
}

func NewSessionHandlerHelper(authRepo repo.AuthRepo, userRepo repo.UserRepo) *SessionHandlerHelper {
	return &SessionHandlerHelper{AuthRepo: authRepo, UserRepo: userRepo}
}
