import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Icon, type IconName } from "../../components/common/Icon";
import AsyncState from "../../components/common/AsyncState";
import { useCart } from "../../hooks/useCart";
import { useCheckoutSubmission } from "../../hooks/useCheckout";
import { MainLayout } from "../../layouts/MainLayout";

const checkoutBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your products right away" },
  { icon: "shield", title: "Secure payments", description: "Trusted and encrypted" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Official keys", description: "100% legitimate products" },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const cart = useCart();
  const checkout = useCheckoutSubmission();
  const requestedItemIds = useMemo(
    () => (searchParams.get("items") ?? "").split(",").filter(Boolean),
    [searchParams],
  );
  const checkoutItems = useMemo(() => {
    const requestedIds = new Set(requestedItemIds);
    return cart.items.filter((item) => requestedIds.has(item.id));
  }, [cart.items, requestedItemIds]);
  const checkoutTotals = useMemo(() => {
    const totals = new Map<string, { subtotal: number; total: number; quantity: number }>();
    checkoutItems.forEach((item) => {
      const currency = item.currency ?? "EUR";
      const current = totals.get(currency) ?? { subtotal: 0, total: 0, quantity: 0 };
      current.subtotal += item.oldPrice * item.quantity;
      current.total += item.price * item.quantity;
      current.quantity += item.quantity;
      totals.set(currency, current);
    });
    return [...totals.entries()].map(([currency, value]) => ({
      currency,
      ...value,
      discount: value.subtotal - value.total,
    }));
  }, [checkoutItems]);
  const checkoutCanProceed =
    requestedItemIds.length > 0 &&
    checkoutItems.length === requestedItemIds.length &&
    !cart.loading &&
    !cart.isRefreshing &&
    !cart.error &&
    checkoutItems.every(
      (item) =>
        item.availabilityStatus === "available" &&
        (item.availableQuantity ?? 0) > 0 &&
        item.quantity <= (item.availableQuantity ?? 0),
    );
  const formatPrice = (value: number, currency = cart.currency) =>
    new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  const formattedTotal =
    checkoutTotals.map((totals) => formatPrice(totals.total, totals.currency)).join(" + ") ||
    formatPrice(0);

  const submitPayment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkoutCanProceed) return;
    setProcessing(true);
    try {
      const result = await checkout.execute({ cartItemIds: requestedItemIds });
      navigate("/order-confirmation", { state: { orderId: result.orderId } });
    } catch {
      setProcessing(false);
    }
  };

  if ((cart.loading || cart.error) && !cart.items.length) {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={cart.error ? "error" : "loading"}
          message={cart.error ?? undefined}
          onRetry={cart.retry}
        />
      </MainLayout>
    );
  }

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="checkout-page">
        {checkout.error && <AsyncState type="error" message={checkout.error} />}
        {!cart.loading && requestedItemIds.length === 0 && (
          <AsyncState
            type="error"
            message="Select at least one available cart item before checkout."
          />
        )}
        {!cart.loading &&
          requestedItemIds.length > 0 &&
          checkoutItems.length !== requestedItemIds.length && (
            <AsyncState type="error" message="Some selected cart items are no longer available." />
          )}
        {checkoutItems.some((item) => item.availabilityStatus === "out_of_stock") && (
          <AsyncState
            type="error"
            message="Unselect out-of-stock items before proceeding to checkout."
          />
        )}
        {checkoutItems.some(
          (item) =>
            item.availabilityStatus === "available" &&
            item.quantity > (item.availableQuantity ?? 0),
        ) && (
          <AsyncState
            type="error"
            message="A cart quantity exceeds current available stock. Update it in your cart before checkout."
          />
        )}
        {checkoutItems.some((item) => item.availabilityStatus === "unknown") &&
          !cart.isRefreshing && (
            <AsyncState
              type="error"
              message="Offer availability could not be verified. Refresh your cart before checkout."
              onRetry={cart.retry}
            />
          )}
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

        <form className="checkout-layout" onSubmit={submitPayment}>
          <div className="checkout-details">
            <section className="checkout-payment">
              <header>
                <Icon name="ecard" size={31} />
                <div>
                  <h2>Payment method</h2>
                  <p>Pay securely with your credit or debit card.</p>
                </div>
              </header>
              <div className="payment-card-form">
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
                    />
                    <b>VISA</b>
                  </div>
                </label>
                <div className="payment-field-row">
                  <label className="payment-field">
                    <span>Expiry date</span>
                    <div>
                      <Icon name="calendar" size={18} />
                      <input aria-label="Expiry date" placeholder="MM / YY" />
                    </div>
                  </label>
                  <label className="payment-field">
                    <span>
                      CVC <Icon name="info" size={14} />
                    </span>
                    <div>
                      <Icon name="lock" size={18} />
                      <input aria-label="CVC" inputMode="numeric" placeholder="CVC" />
                    </div>
                  </label>
                </div>
                <label className="payment-field">
                  <span>Cardholder name</span>
                  <div>
                    <Icon name="user" size={18} />
                    <input aria-label="Cardholder name" placeholder="Name on card" />
                  </div>
                </label>
              </div>
            </section>
          </div>

          <aside className="checkout-order">
            <div className="checkout-order-heading">
              <h2>
                Your order{" "}
                <span>({checkoutItems.reduce((sum, item) => sum + item.quantity, 0)})</span>
              </h2>
              <Link to="/cart">Edit cart</Link>
            </div>
            <div className="checkout-order-items">
              {checkoutItems.map((item) => (
                <article key={item.id}>
                  <img src={item.image} alt="" />
                  <div className="checkout-order-copy">
                    <h3>{item.title}</h3>
                    <p>
                      <Icon name="monitor" size={14} /> {item.platform || "Digital"} <i />{" "}
                      <Icon name="globe" size={12} /> {item.region || "Region unavailable"}
                    </p>
                  </div>
                  <span className="checkout-order-discount">{item.discount}</span>
                  <b className="checkout-order-quantity">×{item.quantity}</b>
                  <div className="checkout-order-price">
                    <strong>{formatPrice(item.price, item.currency ?? cart.currency)}</strong>
                    {item.oldPrice > item.price && (
                      <del>{formatPrice(item.oldPrice, item.currency ?? cart.currency)}</del>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <div className="checkout-totals">
              <dl>
                {checkoutTotals.map((totals) => (
                  <div key={totals.currency}>
                    <dt>Subtotal ({totals.quantity})</dt>
                    <dd>{formatPrice(totals.subtotal, totals.currency)}</dd>
                    <dt>Discount</dt>
                    <dd>−{formatPrice(totals.discount, totals.currency)}</dd>
                    <dt>Total</dt>
                    <dd>{formatPrice(totals.total, totals.currency)}</dd>
                  </div>
                ))}
              </dl>
              <button
                className="checkout-pay"
                type="submit"
                disabled={!checkoutCanProceed || processing}
              >
                <Icon name="lock" size={20} /> Pay {formattedTotal}
              </button>
              <div className="checkout-security">
                <strong>
                  <Icon name="lock" size={16} /> Secure checkout
                </strong>
                <p>Your payment information is protected by industry-standard encryption.</p>
              </div>
            </div>
          </aside>
        </form>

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
      {processing && <PaymentProcessing />}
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

function PaymentProcessing() {
  return (
    <div className="payment-processing-layer" role="dialog" aria-modal="true">
      <div className="payment-processing-modal">
        <div className="payment-processing-icon">
          <Icon name="ecard" size={44} />
        </div>
        <h2>Processing your payment...</h2>
        <p>Please don&apos;t close this window. This may take a few seconds.</p>
        <div className="payment-processing-status">
          <i />
          <span>Processing payment</span>
        </div>
      </div>
    </div>
  );
}
