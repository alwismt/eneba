package model

import (
	"time"
	"uuid"

	"github.com/alwismt/eneba/internal/types"
)

type VendorProfile struct {
	ID                 uuid.UUID                `db:"id" json:"id"`
	UserID             uuid.UUID                `db:"user_id" json:"userId"`
	Name               string                   `db:"vendor_name" json:"name"`
	Slug               string                   `db:"slug" json:"slug"`
	Type               types.VendorType         `db:"vendor_type" json:"vendor_type"`
	CountryCode        string                   `db:"country_code" json:"country_code"`
	Status             types.VendorStatus       `db:"status" json:"status"`
	VerificationStatus types.VerificationStatus `db:"verification_status" json:"verification_status"`
	CreatedAt          time.Time                `db:"created_at" json:"-"`
	UpdatedAt          time.Time                `db:"updated_at" json:"-"`
}
