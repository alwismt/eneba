package types

type ProductType string
type ProductStatus string
type VendorStatus string
type VerificationStatus string
type PaymentStatus string
type PaymentRecordStatus string
type OrderStatus string

const (
	ProductStatusDraft    ProductStatus = "draft"
	ProductStatusActive   ProductStatus = "active"
	ProductStatusInactive ProductStatus = "inactive"
)

const (
	ProductTypeGame         ProductType = "game"
	ProductTypeGiftCard     ProductType = "gift_card"
	ProductTypeSubscription ProductType = "subscription"
)

const (
	VendorStatusPending   VendorStatus = "pending"
	VendorStatusActive    VendorStatus = "active"
	VendorStatusSuspended VendorStatus = "suspended"
	VendorStatusRejected  VendorStatus = "rejected"
)

const (
	VerificationStatusPending  VerificationStatus = "pending"
	VerificationStatusVerified VerificationStatus = "verified"
	VerificationStatusRejected VerificationStatus = "rejected"
)

const (
	PaymentStatusPending  PaymentStatus = "pending"
	PaymentStatusPaid     PaymentStatus = "paid"
	PaymentStatusFailed   PaymentStatus = "failed"
	PaymentStatusRefunded PaymentStatus = "refunded"
)

const (
	PaymentRecordStatusPending    PaymentRecordStatus = "pending"
	PaymentRecordStatusProcessing PaymentRecordStatus = "processing"
	PaymentRecordStatusSucceeded  PaymentRecordStatus = "succeeded"
	PaymentRecordStatusFailed     PaymentRecordStatus = "failed"
	PaymentRecordStatusCancelled  PaymentRecordStatus = "cancelled"
	PaymentRecordStatusRefunded   PaymentRecordStatus = "refunded"
)

const (
	OrderStatusPending   OrderStatus = "pending"
	OrderStatusCompleted OrderStatus = "completed"
	OrderStatusCancelled OrderStatus = "cancelled"
)
