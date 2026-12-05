package model

import "uuid"

type Regions []Region

type Region struct {
	ID    uuid.UUID `db:"id" json:"id"`
	Name  string    `db:"name" json:"name"`
	Code  string    `db:"code" json:"code"`
	Count uint      `db:"count" json:"count"`
}
