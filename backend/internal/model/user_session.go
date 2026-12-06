package model

import (
	"time"
	"uuid"
)

type LoggedInSession struct {
	ID        uuid.UUID      `db:"session_id" json:"-"`
	UserID    uuid.UUID      `db:"session_user_id" json:"-"`
	ExpiresAt time.Time      `db:"expires_at" json:"-"`
	RevokedAt *time.Time     `db:"revoked_at" json:"-"`
	User      *User          `db:"-" json:"-"`
	Vendor    *VendorProfile `db:"-" json:"-"`
}

func (s *LoggedInSession) IsExpired() bool {
	return s == nil || s.RevokedAt != nil || !time.Now().UTC().Before(s.ExpiresAt)
}

func (s *LoggedInSession) IsVendor() bool {
	return s.Vendor != nil
}
