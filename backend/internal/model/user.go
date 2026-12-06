package model

import (
	"time"
	"uuid"
)

type User struct {
	ID            uuid.UUID  `db:"id" json:"id"`
	FirstName     string     `db:"first_name" json:"firstName"`
	LastName      string     `db:"last_name" json:"lastName"`
	Email         string     `db:"email" json:"email"`
	PasswordHash  string     `db:"password_hash" json:"-"`
	Status        string     `db:"status" json:"-"`
	EmailVerified bool       `db:"email_verified" json:"emailVerified"`
	LastLoginAt   *time.Time `db:"last_login_at" json:"-"`
	CreatedAt     time.Time  `db:"created_at" json:"-"`
	UpdatedAt     time.Time  `db:"updated_at" json:"-"`
	DeletedAt     *time.Time `db:"deleted_at" json:"-"`
}
