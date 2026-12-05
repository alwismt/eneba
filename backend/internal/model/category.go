package model

import (
	"time"
	"uuid"

	"github.com/alwismt/eneba/internal/types"
)

type Categories []*Category

type Category struct {
	ID          uuid.UUID            `db:"id" json:"id"`
	ParentID    *uuid.UUID           `db:"parent_id" json:"parentId,omitempty"`
	Name        string               `db:"name" json:"name"`
	Slug        string               `db:"slug" json:"slug"`
	Description *string              `db:"description" json:"description,omitempty"`
	SortOrder   uint                 `db:"sort_order" json:"sortOrder"`
	Status      types.CategoryStatus `db:"status" json:"status"`
	CreatedAt   time.Time            `db:"created_at" json:"-"`
	UpdatedAt   time.Time            `db:"updated_at" json:"-"`

	Children Categories `json:"children,omitempty"`
}
