package model

import "uuid"

type Platforms []Platform

type Platform struct {
	ID    uuid.UUID `db:"id" json:"id"`
	Name  string    `db:"name" json:"name"`
	Count uint      `db:"count" json:"count"`
}
