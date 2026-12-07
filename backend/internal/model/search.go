package model

type TrendingSearch struct {
	Query string `db:"query" json:"query"`
	Count int64  `db:"count" json:"count"`
}
