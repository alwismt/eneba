import { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { productQueryKey } from "../../api/queryKeys";
import AsyncState from "../../components/common/AsyncState";
import { Icon, type IconName } from "../../components/common/Icon";
import { useOrderDetails } from "../../hooks/useOrder";
import { MainLayout } from "../../layouts/MainLayout";
import { productsService } from "../../services/products.service";

const checkoutBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your products right away" },
  { icon: "shield", title: "Secure payments", description: "Trusted and encrypted" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Official keys", description: "100% legitimate products" },
];

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const orderId = searchParams.get("order_id") ?? "";
  const orderState = useOrderDetails(orderId);
  const order = orderState.data;
  const itemCount = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const productImageQueries = useQueries({
    queries: (order?.items ?? []).map((item) => ({
      queryKey: productQueryKey(`id:${item.productId}`),
      queryFn: ({ signal }) => productsService.getById(item.productId, { signal }),
      enabled: Boolean(item.productId),
      staleTime: 5 * 60 * 1000,
    })),
  });

  if (!orderId || orderState.loading || orderState.error || !order) {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={
            orderState.error
              ? "error"
              : !orderId
                ? "empty"
                : orderState.loading
                  ? "loading"
                  : "empty"
          }
          message={
            !orderId ? "No order was selected for checkout." : (orderState.error ?? undefined)
          }
          onRetry={orderState.error ? orderState.retry : undefined}
        />
        <Link className="continue-shopping" to="/cart">
          <Icon name="arrowLeft" size={18} /> Return to cart
        </Link>
      </MainLayout>
    );
  }

  const formatPrice = (value: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: order.currency,
      }).format(value);
    } catch {
      return `${value.toFixed(2)} ${order.currency}`;
    }
  };

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="checkout-page">
        <div className="checkout-topline">
          <h1>Checkout</h1>
          <ol className="checkout-progress" aria-label="Checkout progress">
            <li className="complete">
              <span>
                <Icon name="check" size={16} />
              </span>
              <b>Checkout</b>
            </li>
            <li className="active">
              <span>2</span>
              <b>Payment</b>
            </li>
            <li>
              <span>3</span>
              <b>
                <i className="desktop-only">Order </i>Confirmation
              </b>
            </li>
          </ol>
        </div>

        <div className="checkout-layout">
          <div className="checkout-details">
            <section className="checkout-payment">
              <header>
                <Icon name="ecard" size={31} />
                <div>
                  <h2>Payment method</h2>
                  <p>Pay securely with your credit or debit card.</p>
                </div>
              </header>
              <div className="payment-card-form" aria-label="Credit or debit card details">
                <div className="payment-card-heading">
                  <span>
                    <i /> Credit / Debit Card
                  </span>
                  <CardBrands />
                </div>
                <label className="payment-field payment-card-number">
                  <span>Card number</span>
                  <div>
                    <Icon name="ecard" size={20} />
                    <input
                      aria-label="Card number"
                      inputMode="numeric"
                      placeholder="1234 5678 9012 3456"
                      readOnly
                    />
                    <b>VISA</b>
                  </div>
                </label>
                <div className="payment-field-row">
                  <label className="payment-field">
                    <span>Expiry date</span>
                    <div>
                      <Icon name="calendar" size={18} />
                      <input aria-label="Expiry date" placeholder="MM / YY" readOnly />
                    </div>
                  </label>
                  <label className="payment-field">
                    <span>
                      CVC <Icon name="info" size={14} />
                    </span>
                    <div>
                      <Icon name="lock" size={18} />
                      <input aria-label="CVC" inputMode="numeric" placeholder="CVC" readOnly />
                    </div>
                  </label>
                </div>
                <label className="payment-field">
                  <span>Cardholder name</span>
                  <div>
                    <Icon name="user" size={18} />
                    <input aria-label="Cardholder name" placeholder="Name on card" readOnly />
                  </div>
                </label>
              </div>
            </section>
          </div>

          <aside className="checkout-order">
            <div className="checkout-order-heading">
              <h2>
                Your order <span>({itemCount})</span>
              </h2>
            </div>
            <div className="checkout-order-items">
              {order.items.map((item, index) => (
                <article key={item.id}>
                  <span className="checkout-order-art" aria-hidden="true">
                    <CheckoutProductImage
                      image={productImageQueries[index]?.data?.image}
                      productName={item.productName}
                    />
                  </span>
                  <div className="checkout-order-copy">
                    <h3>{item.productName}</h3>
                    <p>
                      <Icon name="monitor" size={14} /> {item.platformName} <i />{" "}
                      <Icon name="globe" size={12} /> {item.regionName}
                    </p>
                  </div>
                  <b className="checkout-order-quantity">×{item.quantity}</b>
                  <div className="checkout-order-price">
                    <strong>{formatPrice(item.totalPrice)}</strong>
                    <small>{formatPrice(item.unitPrice)} each</small>
                  </div>
                </article>
              ))}
            </div>
            <div className="checkout-totals">
              <dl>
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(order.subtotal)}</dd>
                </div>
                <div>
                  <dt>Discount</dt>
                  <dd>−{formatPrice(order.discount)}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
              </dl>
              <button
                className="checkout-pay"
                type="button"
                disabled
                aria-describedby="checkout-payment-note"
              >
                <Icon name="lock" size={20} /> Pay {formatPrice(order.total)}
              </button>
              <div className="checkout-security">
                <strong>
                  <Icon name="lock" size={16} /> Secure checkout
                </strong>
                <p id="checkout-payment-note">
                  Payment processing is not available for this order yet.
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section className="checkout-benefits" aria-label="Checkout benefits">
          {checkoutBenefits.map((benefit) => (
            <article key={benefit.title}>
              <Icon name={benefit.icon} size={31} />
              <span>
                <strong>{benefit.title}</strong>
                <small>{benefit.description}</small>
              </span>
            </article>
          ))}
        </section>
      </div>
    </MainLayout>
  );
}

function CardBrands() {
  return (
    <span className="card-brands" aria-label="Visa, Mastercard and American Express accepted">
      <b>VISA</b>
      <i className="mastercard">
        <em />
        <em />
      </i>
      <b>AMEX</b>
    </span>
  );
}

function CheckoutProductImage({ image, productName }: { image?: string; productName: string }) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) return <Icon name="games" size={23} />;

  return <img src={image} alt={productName} onError={() => setFailed(true)} />;
}
