export interface OrderDetails {
  id: string;
  userId: string;
  status: string;
  paymentStatus: string;
  currency: string;
  subtotal: number;
  discount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemDetails[];
}

export interface OrderItemDetails {
  id: string;
  orderId: string;
  productOfferId: string;
  productId: string;
  productName: string;
  platformName: string;
  regionName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  fulfillmentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderKey {
  id: string;
  orderItemId: string;
  productOfferId: string;
  key: string;
  status: string;
  createdAt: string;
}
