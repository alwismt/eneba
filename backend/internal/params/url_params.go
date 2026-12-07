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
	ProductId    = "product_id"
	CartItemId   = "item_id"
	OrderId      = "order_id"
	PaymentId    = "payment_id"
)

var (
	CategoryIdParm   = fmt.Sprintf("{%s}", CategoryId)
	CategorySlugParm = fmt.Sprintf("{%s}", CategorySlug)
	ProductSlugParm  = fmt.Sprintf("{%s}", ProductSlug)
	ProductIdParm    = fmt.Sprintf("{%s}", ProductId)
	CartItemIdParm   = fmt.Sprintf("{%s}", CartItemId)
	OrderIdParm      = fmt.Sprintf("{%s}", OrderId)
	PaymentIdParm    = fmt.Sprintf("{%s}", PaymentId)
)
