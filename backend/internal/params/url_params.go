package params

import (
	"fmt"
	"regexp"
)

var SlugRegex = regexp.MustCompile(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)

const (
	CategoryId   = "category_id"
	CategorySlug = "category_slug"
	ProductSlug  = "product_slug"
	CartItemId   = "item_id"
	OrderId      = "order_id"
)

var (
	CategoryIdParm   = fmt.Sprintf("{%s}", CategoryId)
	CategorySlugParm = fmt.Sprintf("{%s}", CategorySlug)
	ProductSlugParm  = fmt.Sprintf("{%s}", ProductSlug)
	CartItemIdParm   = fmt.Sprintf("{%s}", CartItemId)
	OrderIdParm      = fmt.Sprintf("{%s}", OrderId)
)
